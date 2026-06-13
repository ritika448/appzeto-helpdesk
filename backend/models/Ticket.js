const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
  title: {
    type: String,
    required: true,
    maxlength: 20
  },
  description: {
    type: String,
    required: true,
    maxlength: 100
  },
  category: {
    type: String,
    enum: ['Bug', 'Feature', 'Billing', 'Other'],
    required: true
  },
  priority: {
    type: String,
    enum: ['Low', 'Medium', 'High', 'Critical'],
    required: true
  },
  status: {
    type: String,
    enum: ['Open', 'In Progress', 'Resolved', 'Closed'],
    default: 'Open'
  },
  version: {
    type: Number,
    default: 1
  },
  assignedAgent: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Agent',
    default: null
  },
  slaDeadline: {
    type: Date,
    default: () => new Date(Date.now() + 24 * 60 * 60 * 1000) // Default SLA: 24 hours
  },
  comments: [{
    text: String,
    author: String,
    createdAt: { type: Date, default: Date.now }
  }],
  history: [{
    action: String,
    user: String,
    date: { type: Date, default: Date.now }
  }]
}, { timestamps: true });

module.exports = mongoose.model('Ticket', ticketSchema);
