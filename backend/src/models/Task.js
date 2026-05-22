const mongoose = require('mongoose');

const TaskSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  title: { type: String, required: true },
  inputText: { type: String, required: true },
  operation: { type: String, enum: ['uppercase', 'lowercase', 'reverse', 'word_count'], required: true },
  status: { type: String, enum: ['pending', 'running', 'success', 'failed'], default: 'pending' },
  result: { type: String, default: null },
  logs: { type: String, default: '' }
}, { timestamps: true });

// Industry Standard Indexing for high-volume task filtering 
TaskSchema.index({ userId: 1, status: 1 });

module.exports = mongoose.model('Task', TaskSchema);