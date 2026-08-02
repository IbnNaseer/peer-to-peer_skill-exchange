const mongoose = require('mongoose');

let cloudConn = null;

function initDualDatabase(cloudUri) {
  if (!cloudUri) return;

  try {
    cloudConn = mongoose.createConnection(cloudUri, {
      serverSelectionTimeoutMS: 2000,
      connectTimeoutMS: 2000,
      autoIndex: false
    });

    cloudConn.on('connected', () => {
      console.log('Cloud Atlas background sync connected');
    });

    cloudConn.on('error', (err) => {
      console.warn('Cloud Atlas sync offline / warning:', err.message);
    });
  } catch (err) {
    console.warn('Unable to initialize Cloud Atlas sync:', err.message);
  }
}

async function syncToCloud(modelName, action, docOrId) {
  if (!cloudConn || cloudConn.readyState !== 1 || !modelName) return;

  setImmediate(async () => {
    try {
      const localModel = mongoose.models[modelName];
      if (!localModel) return;

      const CloudModel = cloudConn.models[modelName] || cloudConn.model(modelName, localModel.schema);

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
      console.warn(`Cloud Atlas sync error [${modelName} ${action}]:`, err.message);
    }
  });
}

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
    } catch (err) {}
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
    } catch (err) {}
  });
}

module.exports = {
  initDualDatabase,
  syncToCloud,
  dualWritePlugin
};
