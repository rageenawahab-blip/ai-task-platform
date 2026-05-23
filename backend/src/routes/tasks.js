const express = require('express');
const router = express.Router();
const { createClient } = require('redis');
const Task = require('../models/Task');
const auth = require('../middleware/auth');

// Initialize Redis Client
const redisClient = createClient({ url: process.env.REDIS_URL });
redisClient.connect().catch(console.error);

// Create and Queue a Task [cite: 3, 5, 6]
router.post('/', auth, async (req, res) => {
  try {
    const { title, inputText, operation } = req.body;
    
   // Inside router.post('/', auth, async (req, res) => { ...
const newTask = new Task({
    userId: req.user.id,
    title,
    inputText,
    operation,
    status: 'pending' // REQUIRED: Set initial state
});

    const savedTask = await newTask.save();

    // Push task ID into the Redis queue named 'tasks_queue' [cite: 6]
    await redisClient.rPush('tasks_queue', savedTask._id.toString());

    res.status(201).json(savedTask);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all tasks for logged-in user [cite: 4]
router.get('/', auth, async (req, res) => {
  try {
    const tasks = await Task.find({ userId: req.user.id }).sort({ createdAt: -1 });
    res.json(tasks);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;