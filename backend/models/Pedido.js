const mongoose = require('mongoose');

const pedidoSchema = new mongoose.Schema({
  cliente: {
    type: String,
    required: true
  },
  valor: {
    type: Number,
    required: true
  },
  tier: {
    type: String,
    enum: ['BRONZE', 'PRATA', 'OURO', 'DIAMANTE'],
    required: true
  },
  priority: {
    type: String,
    enum: ['VIP', 'NORMAL'],
    required: true
  },
  observacoes: {
    type: String,
    default: ''
  },
  processado: {
    type: Boolean,
    default: false
  },
  criadoEm: {
    type: Date,
    default: Date.now
  },
  processadoEm: {
    type: Date
  }
}, {
  timestamps: true,
  autoIndex: false
});

pedidoSchema.index({ priority: 1, processado: 1 });
pedidoSchema.index({ processado: 1 });
pedidoSchema.index({ tier: 1 });

module.exports = mongoose.model('Pedido', pedidoSchema);

