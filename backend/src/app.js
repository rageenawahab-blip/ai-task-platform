const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const connectDB = require('./config/db');
require('dotenv').config();
const mongoose = require('mongoose');
const app = express();

// Connect to MongoDB
connectDB();

// Global Security Middleware 
app.use(helmet()); 
app.use(cors());
app.use(express.json());

// Rate Limiting to prevent DDOS / high traffic abuse 
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100 // limit each IP to 100 requests per windowMs
});
app.use('/api/', limiter);

// Health Check Endpoint
app.get('/health', async (req, res) => {
  // Check if DB is connected
  const dbStatus = mongoose.connection.readyState === 1;
  if (dbStatus) {
    res.status(200).json({ status: 'UP', database: 'connected' });
  } else {
    res.status(503).json({ status: 'DOWN', database: 'disconnected' });
  }
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/tasks', require('./routes/tasks'));


const PORT = process.env.PORT || 5000;
// Fixed line:
const server = app.listen(PORT, () => console.log(`Server running on port ${PORT}`));