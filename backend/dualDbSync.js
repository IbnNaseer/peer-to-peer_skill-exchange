const mongoose = require('mongoose');

let cloudConn = null;

/**
 * Initializes secondary background connection to Cloud MongoDB Atlas for dual-write backups.
 */
function initDualDatabase(cloudUri) {
  if (!cloudUri) {
    console.log('ℹ️ CLOUD_MONGO_URI not set. Running in local-only database mode.');
    return;
  }

  try {
    cloudConn = mongoose.createConnection(cloudUri);

    cloudConn.on('connected', () => {
      console.log('⚡ Cloud Atlas MongoDB connected (Background Dual-Write Sync Active)');
    });

    cloudConn.on('error', (err) => {
      console.warn('⚠️ Cloud Atlas sync notice (Local DB operating normally):', err.message);
    });
  } catch (err) {
    console.warn('⚠️ Could not initialize Cloud Atlas background sync:', err.message);
  }
}

/**
 * Asynchronously syncs local database operations to Cloud Atlas without blocking local user response times.
 */
async function syncToCloud(modelName, action, docOrId) {
  if (!cloudConn || cloudConn.readyState !== 1 || !modelName) return;

  // Run in background setImmediate to ensure 0 impact on main thread
  setImmediate(async () => {
    try {
      // Get or register model on Cloud connection
      const localModel = mongoose.models[modelName];
      if (!localModel) return;

      let CloudModel;
      if (cloudConn.models[modelName]) {
        CloudModel = cloudConn.models[modelName];
      } else {
        CloudModel = cloudConn.model(modelName, localModel.schema);
      }

      if (action === 'save') {
        const plainObj = docOrId.toObject ? docOrId.toObject() : docOrId;
        await CloudModel.replaceOne({ _id: plainObj._id }, plainObj, { upsert: true });
      } else if (action === 'insertMany') {
        const docs = Array.isArray(docOrId) ? docOrId : [docOrId];
        for (const d of docs) {
          const plainObj = d.toObject ? d.toObject() : d;
          await CloudModel.replaceOne({ _id: plainObj._id }, plainObj, { upsert: true });
        }
      } else if (action === 'delete') {
        await CloudModel.deleteOne({ _id: docOrId });
      }
    } catch (err) {
      console.warn(`⚠️ Cloud Atlas sync notice [${modelName} ${action}]:`, err.message);
    }
  });
}

/**
 * Global Mongoose Plugin for automatic dual-write synchronization.
 */
function dualWritePlugin(schema) {
  schema.post('save', function (doc) {
    if (this.constructor && this.constructor.modelName) {
      syncToCloud(this.constructor.modelName, 'save', doc);
    }
  });

  schema.post('insertMany', function (docs) {
    if (this && this.modelName) {
      syncToCloud(this.modelName, 'insertMany', docs);
    }
  });

  schema.post(['findOneAndUpdate', 'updateOne', 'replaceOne', 'findByIdAndUpdate'], async function (res) {
    try {
      const model = this.model;
      if (!model || !model.modelName) return;

      let targetId = res ? res._id : null;
      if (!targetId && this.getQuery) {
        const query = this.getQuery();
        targetId = query._id;
      }

      if (targetId) {
        const updatedDoc = await model.findById(targetId).lean();
        if (updatedDoc) {
          syncToCloud(model.modelName, 'save', updatedDoc);
        }
      }
    } catch (err) {
      // Ignore background sync query errors
    }
  });

  schema.post(['findOneAndDelete', 'deleteOne', 'deleteMany', 'findByIdAndDelete'], function (res) {
    try {
      const model = this.model;
      if (!model || !model.modelName) return;

      let targetId = res ? res._id : null;
      if (!targetId && this.getQuery) {
        const query = this.getQuery();
        targetId = query._id;
      }

      if (targetId) {
        syncToCloud(model.modelName, 'delete', targetId);
      }
    } catch (err) {
      // Ignore background delete sync errors
    }
  });
}

module.exports = {
  initDualDatabase,
  syncToCloud,
  dualWritePlugin
};
