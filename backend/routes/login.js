const express = require('express');
const router = express.Router();
const axios = require('axios');

router.post('/executar', async (req, res) => {
  try {
    const { quantidade } = req.body;

    if (!quantidade || quantidade < 1) {
      return res.status(400).json({ erro: 'Quantidade inválida' });
    }

    const response = await axios.post(`${process.env.PYTHON_SERVICE_URL}/login`, {
      quantidade
    });

    res.json(response.data);
  } catch (error) {
    console.error('Erro ao executar logins:', error);
    res.status(500).json({ erro: error.message });
  }
});

module.exports = router;


