const mongoose = require('mongoose');

const orderSchema = new mongoose.Schema({
  customer: {
    type: String,
    required: true
  },
  amount: {
    type: Number,
    required: true
  },
  tier: {
    type: String,
    enum: ['BRONZE', 'SILVER', 'GOLD', 'DIAMOND'],
    required: true
  },
  priority: {
    type: String,
    enum: ['VIP', 'NORMAL'],
    required: true
  },
  notes: {
    type: String,
    default: ''
  },
  processed: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  },
  processedAt: {
    type: Date
  }
}, {
  timestamps: true,
  autoIndex: false
});

orderSchema.index({ priority: 1, processed: 1 });
orderSchema.index({ processed: 1 });
orderSchema.index({ tier: 1 });

module.exports = mongoose.model('Order', orderSchema);

