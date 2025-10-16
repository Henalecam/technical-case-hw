import React, { useState, useEffect, useRef } from 'react';
import axios from 'axios';
import './CasoTeste1.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

const CasoTeste1 = () => {
  const [logs, setLogs] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [carregando, setCarregando] = useState(false);
  const [etapa, setEtapa] = useState('');
  const [progresso, setProgresso] = useState(null);
  const [configuracao, setConfiguracao] = useState({
    totalPedidos: 1000000,
    batchSize: 10000,
    pollingInterval: 15000,
    preset: '1M'
  });
  const intervalIdRef = useRef(null);
  const timeoutIdRef = useRef(null);
  const progressoAnteriorRef = useRef(null);

  const adicionarLog = (mensagem, tipo = 'info') => {
    const timestamp = new Date().toLocaleTimeString('pt-BR');
    setLogs(prev => [...prev, { mensagem, tipo, timestamp }]);
  };

  const limparIntervalos = () => {
    if (intervalIdRef.current) {
      clearInterval(intervalIdRef.current);
      intervalIdRef.current = null;
    }
    if (timeoutIdRef.current) {
      clearTimeout(timeoutIdRef.current);
      timeoutIdRef.current = null;
    }
  };

  useEffect(() => {
    const interval = setInterval(async () => {
      try {
        const response = await axios.get(`${API_URL}/api/pedidos`);
        setMetrics(response.data);
      } catch (error) {
        console.error('Erro ao atualizar métricas:', error);
      }
    }, 5000);

    return () => {
      clearInterval(interval);
      limparIntervalos();
    };
  }, []);

  const presets = {
    '1K': { totalPedidos: 1000, batchSize: 100, pollingInterval: 2000 },
    '10K': { totalPedidos: 10000, batchSize: 500, pollingInterval: 5000 },
    '100K': { totalPedidos: 100000, batchSize: 2000, pollingInterval: 15000 },
    '1M': { totalPedidos: 1000000, batchSize: 10000, pollingInterval: 15000 },
    '2M': { totalPedidos: 2000000, batchSize: 15000, pollingInterval: 15000 }
  };

  const aplicarPreset = (preset) => {
    if (presets[preset]) {
      setConfiguracao(prev => ({
        ...prev,
        ...presets[preset],
        preset
      }));
    }
  };

  const executarCodigo = async () => {
    limparIntervalos();
    setCarregando(true);
    setLogs([]);
    setEtapa('gerando');
    setProgresso(null);
    progressoAnteriorRef.current = null;
    
    try {
      const { totalPedidos, batchSize, pollingInterval } = configuracao;
      const totalFormatado = totalPedidos.toLocaleString('pt-BR');
      const pollingSegundos = (pollingInterval / 1000).toFixed(1);
      
      adicionarLog(`🚀 Iniciando processamento de ${totalFormatado} pedidos...`, 'info');
      adicionarLog(`📊 Configuração - Lote: ${batchSize.toLocaleString()} | Polling: ${pollingSegundos}s`, 'info');
      adicionarLog('💎 Prioridade ativada para pedidos VIP (DIAMANTE)', 'info');
      
      const responseGerar = await axios.post(`${API_URL}/api/pedidos/gerar`, {
        totalPedidos,
        batchSize
      });
      
      if (responseGerar.data.sucesso) {
        adicionarLog('✅ Geração iniciada com sucesso', 'success');
        adicionarLog('🔄 Iniciando monitoramento de progresso...', 'info');
        setEtapa('processando');
        
        intervalIdRef.current = setInterval(async () => {
          try {
            const responseProgresso = await axios.get(`${API_URL}/api/pedidos/progresso`);
            const novoProgresso = responseProgresso.data;
            
            if (progressoAnteriorRef.current) {
              const anterior = progressoAnteriorRef.current;
              const deltaTotal = novoProgresso.pedidosProcessados - anterior.pedidosProcessados;
              const deltaVIP = novoProgresso.pedidosVIPProcessados - anterior.pedidosVIPProcessados;
              const deltaNormal = novoProgresso.pedidosNormalProcessados - anterior.pedidosNormalProcessados;
              
              if (deltaTotal > 0) {
                adicionarLog(`📈 Atualização - Processados: +${deltaTotal.toLocaleString()} (Total: ${novoProgresso.pedidosProcessados.toLocaleString()}/${novoProgresso.totalPedidos.toLocaleString()})`, 'info');
                adicionarLog(`   💎 VIP: +${deltaVIP.toLocaleString()} (${novoProgresso.pedidosVIPProcessados.toLocaleString()}/${novoProgresso.pedidosVIP.toLocaleString()} - ${novoProgresso.percentualVIP}%)`, 'info');
                adicionarLog(`   👤 Normal: +${deltaNormal.toLocaleString()} (${novoProgresso.pedidosNormalProcessados.toLocaleString()}/${novoProgresso.pedidosNormal.toLocaleString()} - ${novoProgresso.percentualNormal}%)`, 'info');
                adicionarLog(`   📊 Progresso Total: ${novoProgresso.percentualTotal}%`, 'info');
              }
            } else {
              adicionarLog(`📊 Estado Inicial - Total: ${novoProgresso.totalPedidos.toLocaleString()} pedidos gerados`, 'info');
              adicionarLog(`   💎 VIP: ${novoProgresso.pedidosVIP.toLocaleString()} | 👤 Normal: ${novoProgresso.pedidosNormal.toLocaleString()}`, 'info');
              adicionarLog(`   🔸 BRONZE: ${novoProgresso.pedidosBronze.toLocaleString()} | 🔹 PRATA: ${novoProgresso.pedidosPrata.toLocaleString()}`, 'info');
              adicionarLog(`   🟡 OURO: ${novoProgresso.pedidosOuro.toLocaleString()} | 💠 DIAMANTE: ${novoProgresso.pedidosDiamante.toLocaleString()}`, 'info');
            }
            
            progressoAnteriorRef.current = novoProgresso;
            setProgresso(novoProgresso);
            
            if (novoProgresso.concluido) {
              adicionarLog('═══════════════════════════════════', 'success');
              adicionarLog(`✅ PROCESSAMENTO CONCLUÍDO!`, 'success');
              adicionarLog(`   📊 Total Processado: ${novoProgresso.pedidosProcessados.toLocaleString()} pedidos`, 'success');
              adicionarLog(`   💎 VIP: ${novoProgresso.pedidosVIPProcessados.toLocaleString()} (${novoProgresso.percentualVIP}%)`, 'success');
              adicionarLog(`   👤 Normal: ${novoProgresso.pedidosNormalProcessados.toLocaleString()} (${novoProgresso.percentualNormal}%)`, 'success');
              adicionarLog('═══════════════════════════════════', 'success');
              
              limparIntervalos();
              setCarregando(false);
              setEtapa('concluido');
              
              const responseFinal = await axios.get(`${API_URL}/api/pedidos`);
              setMetrics(responseFinal.data);
            }
          } catch (err) {
            console.error('Erro ao buscar progresso:', err);
            adicionarLog(`⚠️ Erro ao atualizar progresso: ${err.message}`, 'warning');
          }
        }, pollingInterval);
        
        timeoutIdRef.current = setTimeout(() => {
          limparIntervalos();
          adicionarLog('⏱️ Tempo máximo atingido. Verifique o progresso manualmente.', 'warning');
          setCarregando(false);
        }, 600000);
      }
    } catch (error) {
      adicionarLog(`❌ Erro: ${error.message}`, 'error');
      setCarregando(false);
      setEtapa('');
      limparIntervalos();
    }
  };

  const cancelarProcessamento = async () => {
    try {
      limparIntervalos();
      setCarregando(false);
      setEtapa('');
      
      await axios.post(`${API_URL}/api/pedidos/cancelar`);
      adicionarLog('🛑 Processamento cancelado', 'warning');
      
      const response = await axios.get(`${API_URL}/api/pedidos/progresso`);
      setProgresso(response.data);
    } catch (error) {
      adicionarLog(`❌ Erro ao cancelar: ${error.message}`, 'error');
    }
  };

  const resetarBanco = async () => {
    const confirmacao = window.confirm(
      '🔄 Reset Completo\n\n' +
      '• Cancelar processamento atual\n' +
      '• Limpar todos os pedidos\n' +
      '• Limpar métricas\n' +
      '• Limpar logs\n\n' +
      'Tem certeza?'
    );
    
    if (!confirmacao) return;

    try {
      limparIntervalos();
      setCarregando(true);
      setEtapa('');
      
      await axios.post(`${API_URL}/api/pedidos/reset`);
      
      setLogs([]);
      setMetrics(null);
      setProgresso(null);
      adicionarLog('✅ Banco resetado com sucesso', 'success');
      setCarregando(false);
    } catch (error) {
      adicionarLog(`❌ Erro ao resetar: ${error.message}`, 'error');
      setCarregando(false);
    }
  };

  return (
    <div className="caso-container">
      <div className="caso-header">
        <h1>Caso 1: E-commerce com Filas</h1>
        <p className="caso-desc">
          Sistema de processamento de pedidos com priorização VIP usando BullMQ, Redis e MongoDB
        </p>
      </div>

      <div className="caso-content">
        <div className="config-section">
          <div className="config-panel">
            <h3>Configuração do Teste</h3>
            
            <div className="preset-buttons">
              <h4>Presets Rápidos:</h4>
              <div className="preset-grid">
                {Object.entries(presets).map(([key, config]) => (
                  <button
                    key={key}
                    className={`preset-btn ${configuracao.preset === key ? 'active' : ''}`}
                    onClick={() => aplicarPreset(key)}
                    disabled={carregando}
                  >
                    <div className="preset-name">{key}</div>
                    <div className="preset-desc">{config.totalPedidos.toLocaleString()} pedidos</div>
                    <div className="preset-desc">{(config.pollingInterval / 1000)}s polling</div>
                  </button>
                ))}
              </div>
            </div>

            <div className="custom-config">
              <h4>Configuração Customizada:</h4>
              <div className="config-row">
                <div className="config-item">
                  <label>Total de Pedidos:</label>
                  <input
                    type="number"
                    value={configuracao.totalPedidos}
                    onChange={(e) => setConfiguracao(prev => ({...prev, totalPedidos: parseInt(e.target.value) || 1000, preset: 'custom'}))}
                    min="1"
                    max="2000000"
                    disabled={carregando}
                  />
                </div>
                <div className="config-item">
                  <label>Tamanho do Lote:</label>
                  <input
                    type="number"
                    value={configuracao.batchSize}
                    onChange={(e) => setConfiguracao(prev => ({...prev, batchSize: parseInt(e.target.value) || 100, preset: 'custom'}))}
                    min="50"
                    max="50000"
                    disabled={carregando}
                  />
                </div>
                <div className="config-item">
                  <label>Polling (ms):</label>
                  <input
                    type="number"
                    value={configuracao.pollingInterval}
                    onChange={(e) => setConfiguracao(prev => ({...prev, pollingInterval: parseInt(e.target.value) || 2000, preset: 'custom'}))}
                    min="1000"
                    max="60000"
                    disabled={carregando}
                  />
                </div>
              </div>
            </div>
          </div>

          <div className="actions">
            <button 
              onClick={executarCodigo} 
              disabled={carregando}
              className="btn-primary"
            >
              <span className="btn-icon">🚀</span>
              {carregando ? 'Processando...' : 'Executar Teste'}
            </button>
            
            {carregando && (
              <button 
                onClick={cancelarProcessamento}
                className="btn-warning"
              >
                <span className="btn-icon">⏹️</span>
                Cancelar
              </button>
            )}
            
            <button 
              onClick={resetarBanco}
              className="btn-danger"
            >
              <span className="btn-icon">🔄</span>
              Reset Banco
            </button>
          </div>

          {etapa && (
            <div className="etapa-atual">
              <strong>Status:</strong> {etapa}
              {configuracao.preset !== 'custom' && (
                <span className="preset-info"> (Preset: {configuracao.preset})</span>
              )}
              {logs.length > 0 && (
                <div className="ultimo-log">
                  <strong>Última Atividade:</strong> {logs[logs.length - 1].mensagem}
                  <span className="log-timestamp"> - {logs[logs.length - 1].timestamp}</span>
                </div>
              )}
            </div>
          )}
        </div>

        <div className="metrics-section">
          <h3>Métricas do Sistema</h3>
          <div className="metrics-content">
            {metrics ? (
              <div className="metrics-grid">
                <div className="metric-card highlight-total">
                  <div className="metric-label">Total de Pedidos</div>
                  <div className="metric-value">{(metrics.total || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card highlight-vip">
                  <div className="metric-label">VIP Gerados</div>
                  <div className="metric-value">{(progresso?.pedidosVIP || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card highlight-normal">
                  <div className="metric-label">Normal Gerados</div>
                  <div className="metric-value">{(progresso?.pedidosNormal || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card highlight-vip">
                  <div className="metric-label">VIP Processados</div>
                  <div className="metric-value">{(progresso?.pedidosVIPProcessados || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card highlight-normal">
                  <div className="metric-label">Normal Processados</div>
                  <div className="metric-value">{(progresso?.pedidosNormalProcessados || 0).toLocaleString('pt-BR')}</div>
                </div>

                {metrics.metrics?.tempoTotal && typeof metrics.metrics.tempoTotal === 'number' && (
                  <div className="metric-card full-width">
                    <div className="metric-label">Tempo Total</div>
                    <div className="metric-value">{metrics.metrics.tempoTotal.toFixed(2)}s</div>
                  </div>
                )}

                <div className="metric-card tier-bronze">
                  <div className="metric-label">BRONZE</div>
                  <div className="metric-value">{(progresso?.pedidosBronze || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card tier-prata">
                  <div className="metric-label">PRATA</div>
                  <div className="metric-value">{(progresso?.pedidosPrata || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card tier-ouro">
                  <div className="metric-label">OURO</div>
                  <div className="metric-value">{(progresso?.pedidosOuro || 0).toLocaleString('pt-BR')}</div>
                </div>

                <div className="metric-card tier-diamante">
                  <div className="metric-label">DIAMANTE</div>
                  <div className="metric-value">{(progresso?.pedidosDiamante || 0).toLocaleString('pt-BR')}</div>
                </div>
              </div>
            ) : (
              <div className="no-metrics">
                <p>Nenhuma métrica disponível ainda.</p>
                <p>Execute o código para gerar dados.</p>
              </div>
            )}
          </div>
        </div>

        <div className="progress-section">
          <h3>Progresso em Tempo Real</h3>
          <div className="progress-content">
            {progresso ? (
              <div className="progress-grid">
                <div className="progress-item">
                  <div className="progress-label">Progresso Total</div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill total" 
                      style={{ width: `${progresso.percentualTotal}%` }}
                    ></div>
                  </div>
                  <div className="progress-text">
                    {progresso.pedidosProcessados.toLocaleString()} / {progresso.totalPedidos.toLocaleString()} 
                    ({progresso.percentualTotal}%)
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">Progresso VIP</div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill vip" 
                      style={{ width: `${progresso.percentualVIP}%` }}
                    ></div>
                  </div>
                  <div className="progress-text">
                    {progresso.pedidosVIPProcessados.toLocaleString()} / {progresso.pedidosVIP.toLocaleString()} 
                    ({progresso.percentualVIP}%)
                  </div>
                </div>

                <div className="progress-item">
                  <div className="progress-label">Progresso Normal</div>
                  <div className="progress-bar">
                    <div 
                      className="progress-fill normal" 
                      style={{ width: `${progresso.percentualNormal}%` }}
                    ></div>
                  </div>
                  <div className="progress-text">
                    {progresso.pedidosNormalProcessados.toLocaleString()} / {progresso.pedidosNormal.toLocaleString()} 
                    ({progresso.percentualNormal}%)
                  </div>
                </div>
              </div>
            ) : (
              <div className="no-progress">
                <p>Aguardando início do processamento...</p>
              </div>
            )}
          </div>
        </div>

        <div className="logs-section">
          <h3>Logs Detalhados</h3>
          <div className="logs-container">
            {logs.length > 0 ? (
              logs.map((log, index) => (
                <div key={index} className={`log-entry log-${log.tipo}`}>
                  <span className="log-time">{log.timestamp}</span>
                  <span className="log-message">{log.mensagem}</span>
                </div>
              ))
            ) : (
              <div className="no-logs">Nenhum log ainda. Execute o código para começar.</div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default CasoTeste1;

