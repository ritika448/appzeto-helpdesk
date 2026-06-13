const mongoose = require('mongoose');

const agentSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    unique: true
  },
  maxLoad: {
    type: Number,
    required: true
  },
  currentLoad: {
    type: Number,
    default: 0
  }
});

module.exports = mongoose.model('Agent', agentSchema);
