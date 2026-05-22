const mongoose = require('mongoose');

const connectDB = async () => {
  try {
    // Industry standard: Use robust connection options and handles errors gracefully
    await mongoose.connect(process.env.MONGO_URI);
    console.log('MongoDB Connected Successfully');
  } catch (error) {
    console.error(`Database Connection Error: ${error.message}`);
    process.exit(1); // Exit process with failure
  }
};

module.exports = connectDB;