const express = require('express');
const router = express.Router();
const Pedido = require('../models/Pedido');
const Metrics = require('../models/Metrics');
const { Queue, Worker } = require('bullmq');
const Redis = require('ioredis');

const connection = new Redis({
  host: process.env.REDIS_HOST || 'redis',
  port: 6379,
  maxRetriesPerRequest: null
});

const pedidosQueue = new Queue('pedidos-queue', { connection });

function gerarPedidoAleatorio() {
  const tiers = ['BRONZE', 'PRATA', 'OURO', 'DIAMANTE'];
  const tier = tiers[Math.floor(Math.random() * tiers.length)];
  
  return {
    cliente: `Cliente ${Math.floor(Math.random() * 1000000)}`,
    valor: Math.random() * 1000,
    tier,
    priority: tier === 'DIAMANTE' ? 'VIP' : 'NORMAL',
    observacoes: ''
  };
}

router.post('/gerar-teste', async (req, res) => {
  try {
    const totalPedidos = req.body.quantidade || 1000;
    const batchSize = 100;
    const inicioTotal = Date.now();
    const inicioTotalDate = new Date();

    let quantidadeVIP = 0;
    let quantidadeNormal = 0;
    let quantidadeBronze = 0;
    let quantidadePrata = 0;
    let quantidadeOuro = 0;
    let quantidadeDiamante = 0;

    for (let i = 0; i < totalPedidos; i += batchSize) {
      const pedidos = [];
      for (let j = 0; j < batchSize && (i + j) < totalPedidos; j++) {
        const pedido = gerarPedidoAleatorio();
        pedidos.push(pedido);
        
        if (pedido.priority === 'VIP') quantidadeVIP++;
        else quantidadeNormal++;
        
        if (pedido.tier === 'BRONZE') quantidadeBronze++;
        else if (pedido.tier === 'PRATA') quantidadePrata++;
        else if (pedido.tier === 'OURO') quantidadeOuro++;
        else if (pedido.tier === 'DIAMANTE') quantidadeDiamante++;
      }
      await Pedido.insertMany(pedidos, { ordered: false });
    }

    const fimTotal = Date.now();
    const fimTotalDate = new Date();
    const tempoTotal = (fimTotal - inicioTotal) / 1000;

    await Metrics.create({
      tipo: 'geracao',
      tempoTotal,
      quantidadeVIP,
      quantidadeNormal,
      quantidadeBronze,
      quantidadePrata,
      quantidadeOuro,
      quantidadeDiamante,
      inicioTotal: inicioTotalDate,
      fimTotal: fimTotalDate
    });

    res.json({
      sucesso: true,
      mensagem: `${totalPedidos} pedidos gerados com sucesso`,
      tempoTotal,
      quantidadeVIP,
      quantidadeNormal,
      quantidadeBronze,
      quantidadePrata,
      quantidadeOuro,
      quantidadeDiamante
    });
  } catch (error) {
    console.error('Erro ao gerar pedidos:', error);
    res.status(500).json({ erro: error.message });
  }
});

router.post('/gerar', async (req, res) => {
  try {
    const totalPedidosReq = Number(req.body?.totalPedidos);
    const batchSizeReq = Number(req.body?.batchSize);
    const totalPedidos = Number.isFinite(totalPedidosReq) ? Math.max(1, Math.min(totalPedidosReq, 2_000_000)) : 1000000;
    const batchSize = Number.isFinite(batchSizeReq) ? Math.max(100, Math.min(batchSizeReq, 50000)) : 10000;
    const inicioTotal = Date.now();
    const inicioTotalDate = new Date();

    let quantidadeVIP = 0;
    let quantidadeNormal = 0;
    let quantidadeBronze = 0;
    let quantidadePrata = 0;
    let quantidadeOuro = 0;
    let quantidadeDiamante = 0;
    let processados = 0;

    res.json({ 
      sucesso: true, 
      mensagem: 'Processamento iniciado',
      totalPedidos,
      batchSize
    });

    (async () => {
      try {
        console.log(`🚀 Iniciando geração de ${totalPedidos.toLocaleString()} pedidos em lotes de ${batchSize.toLocaleString()}`);

        for (let i = 0; i < totalPedidos; i += batchSize) {
          const pedidos = [];
          const currentBatchSize = Math.min(batchSize, totalPedidos - i);

          for (let j = 0; j < currentBatchSize; j++) {
            const pedido = gerarPedidoAleatorio();
            pedidos.push(pedido);

            if (pedido.priority === 'VIP') quantidadeVIP++;
            else quantidadeNormal++;
            
            if (pedido.tier === 'BRONZE') quantidadeBronze++;
            else if (pedido.tier === 'PRATA') quantidadePrata++;
            else if (pedido.tier === 'OURO') quantidadeOuro++;
            else if (pedido.tier === 'DIAMANTE') quantidadeDiamante++;
          }

          const pedidosInseridos = await Pedido.insertMany(pedidos, { 
            ordered: false,
            writeConcern: { w: 0 }
          });

          const jobs = pedidosInseridos.map(pedido => ({
            name: pedido.priority === 'VIP' ? 'processar-vip' : 'processar-normal',
            data: { _id: pedido._id },
            opts: {
              priority: pedido.priority === 'VIP' ? 1 : 10,
              removeOnComplete: true,
              removeOnFail: false
            }
          }));

          await pedidosQueue.addBulk(jobs);

          processados += currentBatchSize;
          if (processados % 100000 === 0) {
            console.log(`Progresso: ${processados.toLocaleString()} pedidos gerados`);
          }
        }

        const fimGeracao = Date.now();
        const fimGeracaoDate = new Date();
        const tempoGeracao = (fimGeracao - inicioTotal) / 1000;

        await Metrics.create({
          tipo: 'geracao-assincrona',
          tempoTotal: tempoGeracao,
          quantidadeVIP,
          quantidadeNormal,
          quantidadeBronze,
          quantidadePrata,
          quantidadeOuro,
          quantidadeDiamante,
          inicioTotal: inicioTotalDate,
          fimTotal: fimGeracaoDate
        });

        console.log(`✅ Geração completa: ${totalPedidos.toLocaleString()} pedidos em ${tempoGeracao.toFixed(2)}s`);
        console.log(`   VIP: ${quantidadeVIP.toLocaleString()} | Normal: ${quantidadeNormal.toLocaleString()}`);
        console.log(`   BRONZE: ${quantidadeBronze.toLocaleString()} | PRATA: ${quantidadePrata.toLocaleString()} | OURO: ${quantidadeOuro.toLocaleString()} | DIAMANTE: ${quantidadeDiamante.toLocaleString()}`);
        console.log(`   Workers continuam processando em background...`);

      } catch (error) {
        console.error('Erro no processamento assíncrono:', error);
      }
    })();

  } catch (error) {
    console.error('Erro ao iniciar geração:', error);
    res.status(500).json({ erro: error.message });
  }
});

router.get('/progresso', async (req, res) => {
  try {
    const totalPedidos = await Pedido.countDocuments();
    const pedidosProcessados = await Pedido.countDocuments({ processado: true });
    const pedidosVIP = await Pedido.countDocuments({ priority: 'VIP' });
    const pedidosNormal = await Pedido.countDocuments({ priority: 'NORMAL' });
    const pedidosVIPProcessados = await Pedido.countDocuments({ priority: 'VIP', processado: true });
    const pedidosNormalProcessados = await Pedido.countDocuments({ priority: 'NORMAL', processado: true });
    
    const pedidosBronze = await Pedido.countDocuments({ tier: 'BRONZE' });
    const pedidosPrata = await Pedido.countDocuments({ tier: 'PRATA' });
    const pedidosOuro = await Pedido.countDocuments({ tier: 'OURO' });
    const pedidosDiamante = await Pedido.countDocuments({ tier: 'DIAMANTE' });
    
    const percentualTotal = totalPedidos > 0 ? (pedidosProcessados / totalPedidos * 100).toFixed(2) : 0;
    const percentualVIP = pedidosVIP > 0 ? (pedidosVIPProcessados / pedidosVIP * 100).toFixed(2) : 0;
    const percentualNormal = pedidosNormal > 0 ? (pedidosNormalProcessados / pedidosNormal * 100).toFixed(2) : 0;

    if (pedidosProcessados === totalPedidos && totalPedidos > 0) {
      const metrics = await Metrics.findOne({ tipo: 'geracao-assincrona' }).sort({ criadoEm: -1 });
      if (metrics && !metrics.fimTotal) {
        const fimTotalDate = new Date();
        const tempoTotal = (fimTotalDate - metrics.inicioTotal) / 1000;
        await Metrics.updateOne(
          { _id: metrics._id },
          { 
            fimTotal: fimTotalDate,
            tempoTotal
          }
        );
      }
    }

    res.json({
      totalPedidos,
      pedidosGerados: totalPedidos,
      pedidosProcessados,
      percentualTotal,
      pedidosVIP,
      pedidosVIPProcessados,
      percentualVIP,
      pedidosNormal,
      pedidosNormalProcessados,
      percentualNormal,
      pedidosBronze,
      pedidosPrata,
      pedidosOuro,
      pedidosDiamante,
      concluido: pedidosProcessados === totalPedidos && totalPedidos > 0
    });
  } catch (error) {
    console.error('Erro ao buscar progresso:', error);
    res.status(500).json({ erro: error.message });
  }
});

router.post('/cancelar', async (req, res) => {
  try {
    await pedidosQueue.obliterate({ force: true });
    res.json({ sucesso: true, mensagem: 'Processamento cancelado' });
  } catch (error) {
    console.error('Erro ao cancelar:', error);
    res.status(500).json({ erro: error.message });
  }
});

router.post('/reset', async (req, res) => {
  try {
    await pedidosQueue.obliterate({ force: true });
    await Pedido.deleteMany({});
    await Metrics.deleteMany({});
    res.json({ sucesso: true, mensagem: 'Banco resetado' });
  } catch (error) {
    console.error('Erro ao resetar:', error);
    res.status(500).json({ erro: error.message });
  }
});

router.get('/', async (req, res) => {
  try {
    const pedidos = await Pedido.find().sort({ criadoEm: -1 }).limit(100);
    const metrics = await Metrics.findOne().sort({ criadoEm: -1 });
    
    res.json({
      pedidos,
      metrics,
      total: await Pedido.countDocuments()
    });
  } catch (error) {
    console.error('Erro ao buscar pedidos:', error);
    res.status(500).json({ erro: error.message });
  }
});

const worker = new Worker('pedidos-queue', async (job) => {
  const { _id } = job.data;
  
  await Pedido.updateOne(
    { _id },
    {
      $set: {
        processado: true,
        processadoEm: new Date(),
        observacoes: job.name === 'processar-vip' ? 'enviados com prioridade' : 'processado sem prioridade'
      }
    },
    { writeConcern: { w: 0 } }
  );
}, { 
  connection, 
  concurrency: 1000,
  limiter: {
    max: 5000,
    duration: 1000
  }
});

worker.on('failed', (job, err) => {
  console.error(`Job falhou:`, err.message);
});

module.exports = router;



