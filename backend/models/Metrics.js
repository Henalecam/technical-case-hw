const mongoose = require('mongoose');

const metricsSchema = new mongoose.Schema({
  tipo: {
    type: String,
    required: true
  },
  tempoTotal: {
    type: Number
  },
  quantidadeVIP: {
    type: Number,
    default: 0
  },
  quantidadeNormal: {
    type: Number,
    default: 0
  },
  quantidadeBronze: {
    type: Number,
    default: 0
  },
  quantidadePrata: {
    type: Number,
    default: 0
  },
  quantidadeOuro: {
    type: Number,
    default: 0
  },
  quantidadeDiamante: {
    type: Number,
    default: 0
  },
  inicioTotal: {
    type: Date
  },
  fimTotal: {
    type: Date
  },
  criadoEm: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Metrics', metricsSchema);


