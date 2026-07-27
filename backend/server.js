const dns = require('dns');
dns.setServers(['8.8.8.8', '1.1.1.1']);

const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const { initDualDatabase, dualWritePlugin } = require('./dualDbSync');
mongoose.plugin(dualWritePlugin);

const app = express();

app.use(cors({
  origin: 'http://localhost:4200',
  credentials: true
}));
app.use(express.json({ limit: '2mb' }));
app.use(express.urlencoded({ limit: '2mb', extended: true }));

app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const sessionRoutes = require('./routes/sessions');
const reviewRoutes = require('./routes/reviews');
const creditRoutes = require('./routes/credits');
const uploadRoutes = require('./routes/upload');
const messageRoutes = require('./routes/messages');

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/sessions', sessionRoutes);
app.use('/api/reviews', reviewRoutes);
app.use('/api/credits', creditRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/messages', messageRoutes);

app.get('/', (req, res) => {
  res.json({ message: 'SkillExchange API is running' });
});

const PORT = process.env.PORT || 5000;

async function startServer() {
  try {
    try {
      await mongoose.connect(process.env.MONGO_URI, { serverSelectionTimeoutMS: 3000 });
      console.log('Connected to primary MongoDB');
      initDualDatabase(process.env.CLOUD_MONGO_URI);
    } catch (primaryErr) {
      console.warn(`Primary MongoDB connection failed (${primaryErr.message}). Using Cloud Atlas fallback...`);
      if (process.env.CLOUD_MONGO_URI) {
        await mongoose.connect(process.env.CLOUD_MONGO_URI);
        console.log('Connected to Cloud Atlas MongoDB fallback');
      } else {
        throw primaryErr;
      }
    }

    app.listen(PORT, () => {
      console.log(`Server listening on port ${PORT}`);
    });
  } catch (err) {
    console.error('MongoDB connection error:', err);
  }
}

startServer();