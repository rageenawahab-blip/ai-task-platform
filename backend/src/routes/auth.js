const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const crypto = require('crypto');
const jwt = require('jsonwebtoken');
const User = require('../models/User'); // Uses your exact schema layout

// Register User
router.post('/register', async (req, res) => {
  try {
    // 1. Only look for the three fields your frontend form actually has
    const { username, email, password } = req.body;
    
    // 2. Validate if email already exists
    let userExists = await User.findOne({ email: email.toLowerCase() });
    if (userExists) {
      return res.status(400).json({ message: 'Email is already registered' });
    }

    // 3. Validate if username already exists
    let usernameExists = await User.findOne({ username });
    if (usernameExists) {
      return res.status(400).json({ message: 'Username is taken' });
    }

    // 4. Hash the password cleanly
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // 5. Create the new user with just your schema fields
    const newUser = new User({
      username,
      email: email.toLowerCase(),
      password: hashedPassword
    });

    await newUser.save();

    // 6. Generate the Auth Token with our safe fallback string
    const token = jwt.sign(
      { id: newUser._id }, 
      process.env.JWT_SECRET || 'super_secret_jwt_key_fallback', 
      { expiresIn: '2d' }
    );

    // 7. Send back the token and data to your React app
    res.status(201).json({ 
      token, 
      user: { id: newUser._id, username: newUser.username, email: newUser.email } 
    });

  }  catch (err) {
    console.error("⛔ CRITICAL ERROR STACK:", err.stack); // Changed from err.message
    res.status(500).json({ error: err.stack });
  }
});

// Login User
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) return res.status(400).json({ message: 'Invalid Credentials' });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(400).json({ message: 'Invalid Credentials' });

    const token = jwt.sign(
      { id: user._id }, 
      process.env.JWT_SECRET || 'super_secret_jwt_key_fallback', 
      { expiresIn: '1d' }
    );
    
    res.json({ token, user: { id: user._id, username: user.username } });
  } catch (err) {
    console.error("⛔ CRITICAL LOGIN ERROR:", err.message);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;