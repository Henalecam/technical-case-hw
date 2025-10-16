import React, { useState, useRef } from 'react';
import axios from 'axios';
import './CasoTeste2.css';

const API_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001';

function CasoTeste2() {
  const [quantidade, setQuantidade] = useState(5);
  const [carregando, setCarregando] = useState(false);
  const [resultado, setResultado] = useState(null);
  const cancelTokenRef = useRef(null);

  const executarLogins = async () => {
    if (quantidade < 1 || quantidade > 100) {
      alert('A quantidade deve estar entre 1 e 100');
      return;
    }

    setCarregando(true);
    setResultado(null);

    cancelTokenRef.current = axios.CancelToken.source();

    try {
      const response = await axios.post(`${API_URL}/api/login/executar`, {
        quantidade: parseInt(quantidade)
      }, {
        cancelToken: cancelTokenRef.current.token
      });

      setResultado(response.data);
    } catch (error) {
      if (axios.isCancel(error)) {
        console.log('Requisição cancelada');
      } else {
        console.error('Erro ao executar logins:', error);
        alert('Erro ao executar logins: ' + error.message);
      }
    } finally {
      setCarregando(false);
      cancelTokenRef.current = null;
    }
  };

  const cancelarExecucao = () => {
    if (cancelTokenRef.current) {
      cancelTokenRef.current.cancel('Execução cancelada pelo usuário');
    }
    setCarregando(false);
  };

  const limparResultados = () => {
    setResultado(null);
  };

  return (
    <div className="caso-teste-2">
      <div className="caso-header">
        <h2>Caso de Teste 2 - Automação de Logins com Selenium</h2>
        <p>Múltiplos logins simultâneos com validação e métricas</p>
      </div>

      <div className="caso-content">
        <div className="config-panel">
          <div className="input-group">
            <label htmlFor="quantidade">Quantidade de Logins Simultâneos:</label>
            <input
              id="quantidade"
              type="number"
              min="1"
              max="100"
              value={quantidade}
              onChange={(e) => setQuantidade(e.target.value)}
              disabled={carregando}
            />
          </div>

          <div className="button-group">
            <button
              className="btn btn-primary"
              onClick={executarLogins}
              disabled={carregando}
            >
              <span className="btn-icon">🔐</span>
              {carregando ? 'Executando...' : 'Executar Logins'}
            </button>

            {carregando && (
              <button
                className="btn btn-warning"
                onClick={cancelarExecucao}
              >
                <span className="btn-icon">⏹️</span>
                Cancelar
              </button>
            )}

            {resultado && !carregando && (
              <button
                className="btn btn-danger"
                onClick={limparResultados}
              >
                <span className="btn-icon">🗑️</span>
                Limpar Resultados
              </button>
            )}
          </div>

          <div className="info-box">
            <p><strong>URL:</strong> https://the-internet.herokuapp.com/login</p>
            <p><strong>Usuário:</strong> tomsmith</p>
            <p><strong>Senha:</strong> SuperSecretPassword!</p>
          </div>
        </div>

        {carregando && (
          <div className="loading-panel">
            <div className="spinner"></div>
            <p>Executando {quantidade} login(s) simultâneo(s)...</p>
            <p className="loading-subtext">Isso pode levar alguns instantes</p>
          </div>
        )}

        {resultado && !carregando && (
          <div className="results-panel">
            <div className="summary">
              <h3>Resumo da Execução</h3>
              
              <div className="summary-cards">
                <div className="summary-card">
                  <div className="card-label">Tempo Total</div>
                  <div className="card-value">{resultado.tempoTotal}s</div>
                </div>

                <div className="summary-card">
                  <div className="card-label">Tempo Médio</div>
                  <div className="card-value">{resultado.tempoMedio}s</div>
                </div>

                <div className="summary-card">
                  <div className="card-label">Total de Logins</div>
                  <div className="card-value">{resultado.quantidade}</div>
                </div>

                <div className="summary-card">
                  <div className="card-label">Workers Simultâneos</div>
                  <div className="card-value">{resultado.maxWorkers}</div>
                </div>

                <div className="summary-card success-card">
                  <div className="card-label">Sucessos</div>
                  <div className="card-value">{resultado.sucessos}</div>
                </div>

                <div className="summary-card error-card">
                  <div className="card-label">Falhas</div>
                  <div className="card-value">{resultado.falhas}</div>
                </div>

                <div className="summary-card performance-card">
                  <div className="card-label">Taxa de Sucesso</div>
                  <div className="card-value">{((resultado.sucessos / resultado.quantidade) * 100).toFixed(1)}%</div>
                </div>

                <div className="summary-card performance-card">
                  <div className="card-label">Logins/seg</div>
                  <div className="card-value">{(resultado.quantidade / resultado.tempoTotal).toFixed(2)}</div>
                </div>
              </div>
            </div>

            <div className="details">
              <h3>Detalhes de Cada Login</h3>
              
              <div className="table-container">
                <table className="results-table">
                  <thead>
                    <tr>
                      <th>#</th>
                      <th>Status</th>
                      <th>Token</th>
                      <th>Tempo</th>
                      <th>Mensagem</th>
                    </tr>
                  </thead>
                  <tbody>
                    {resultado.resultados.map((res, index) => (
                      <tr key={index} className={res.status}>
                        <td>{res.index}</td>
                        <td>
                          <span className={`status-badge ${res.status}`}>
                            {res.status === 'sucesso' ? '✓ Sucesso' : '✗ Falha'}
                          </span>
                        </td>
                        <td className="token">{res.token || '-'}</td>
                        <td>{res.tempo}s</td>
                        <td className="mensagem">{res.mensagem}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        )}

        {!resultado && !carregando && (
          <div className="empty-state">
            <p>Configure a quantidade de logins e clique em "Executar Logins"</p>
          </div>
        )}
      </div>
    </div>
  );
}

export default CasoTeste2;


