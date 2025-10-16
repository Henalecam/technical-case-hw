# Teste Backend T3 - H&W Publishing

Sistema completo com dois casos de teste

## 🚀 Deploy Rápido

```bash
# Clone e execute
git clone <repo-url>
cd developer
docker-compose up --build -d

# Acesse
open http://localhost:3000
```

## 📋 Checklist de Conformidade

### ✅ Caso 1: NodeJS + Filas + NoSQL
- [x] Processamento de 1M+ pedidos com priorização VIP (DIAMANTE)
- [x] BullMQ + Redis para filas com prioridade
- [x] MongoDB para persistência
- [x] API REST com endpoints completos
- [x] Métricas: tempo de geração e processamento
- [x] Interface com logs em tempo real
- [x] Controles: Executar, Cancelar, Reset

### ✅ Caso 2: Python + Selenium
- [x] Múltiplos logins simultâneos (1-100)
- [x] URL: https://the-internet.herokuapp.com/login
- [x] Validação de redirecionamento
- [x] Métricas: tempo total, sucessos/falhas
- [x] Interface com tabela de resultados

## 🎯 Funcionalidades Avançadas

### Configuração Flexível
- **Presets**: 1K, 10K, 100K, 1M, 2M pedidos
- **Personalizado**: Total, lote, polling configuráveis
- **Reset Inteligente**: Limpeza completa com confirmação

### Performance Otimizada
- Workers: 1.000 paralelos
- Throughput: 5.000 jobs/segundo
- Write concern: w:0 (não bloqueante)
- Auto-limpeza de jobs concluídos

## 🛠️ Tecnologias

- **Backend**: Node.js + Express + MongoDB + Redis + BullMQ
- **Frontend**: React + Axios
- **Automação**: Python + Selenium + Flask
- **Deploy**: Docker + Docker Compose

## 📊 Endpoints API

### Caso 1 - Pedidos
- `POST /api/pedidos/gerar` - Gera pedidos (body: {totalPedidos?, batchSize?})
- `GET /api/pedidos/progresso` - Status em tempo real
- `POST /api/pedidos/cancelar` - Cancela processamento
- `POST /api/pedidos/reset` - Limpa tudo
- `GET /api/pedidos` - Métricas gerais

### Caso 2 - Logins
- `POST /api/login/executar` - Executa logins (body: {quantidade})

## 🎮 Como Testar

1. **Teste Rápido**: Escolha preset (1K, 10K, 100K, 1M)
2. **Teste Personalizado**: Configure total, lote e polling
3. **Monitore**: Acompanhe logs e progresso em tempo real
4. **Reset**: Limpe tudo para novo teste

## 🔧 Variáveis de Ambiente

```bash
# Backend
MONGODB_URI=mongodb://mongodb:27017/pedidos
REDIS_HOST=redis
REDIS_PORT=6379
PORT=3001

# Frontend
REACT_APP_API_URL=http://localhost:3001
```

## 📈 Métricas Capturadas

- **Tempo de Geração**: Quanto levou para criar os pedidos
- **Tempo de Processamento**: Quanto levou para processar na fila
- **Quantidade por Tipo**: VIP vs Normal
- **Status da Fila**: Ativos, aguardando, completados
- **Progresso em %**: Total, VIP, Normal

## 🚀 Performance Esperada

| Teste | Pedidos | Tempo Geração | Tempo Processamento |
|-------|---------|---------------|-------------------|
| 1K    | 1.000   | ~1s          | ~2s              |
| 10K   | 10.000  | ~3s          | ~5s              |
| 100K  | 100.000 | ~15s         | ~30s             |
| 1M    | 1.000.000| ~60s        | ~90s             |
| 2M    | 2.000.000| ~120s       | ~180s            |

## 🎯 Pronto para Entrega

Sistema completo, testado e otimizado para demonstração técnica.


