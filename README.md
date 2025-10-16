# E-commerce Platform - Order Processing & Automation System

Sistema completo de processamento de pedidos com filas priorizadas e automação de testes com Selenium.

## 🚀 Início Rápido

```bash
docker-compose up --build -d
```

Acesse: **http://localhost:3000**

## 📋 Casos de Teste

### Caso 1: Sistema de Processamento de Pedidos
- **Stack**: Node.js + Express + BullMQ + Redis + MongoDB
- **Capacidade**: Processamento de até 2 milhões de pedidos
- **Priorização**: Pedidos VIP (tier DIAMANTE) processados primeiro
- **Performance**: 1.000 workers paralelos, 5.000 jobs/segundo

**Funcionalidades:**
- Geração massiva de pedidos em lotes configuráveis
- Fila com priorização inteligente (VIP vs Normal)
- Progresso em tempo real com logs detalhados
- Métricas completas por tier (BRONZE, PRATA, OURO, DIAMANTE)
- Polling customizável (2s, 5s ou 15s)
- Controles: Executar, Cancelar, Reset

**Presets Disponíveis:**
- **1K**: 1.000 pedidos | Lote: 100 | Polling: 2s
- **10K**: 10.000 pedidos | Lote: 500 | Polling: 5s
- **100K**: 100.000 pedidos | Lote: 2.000 | Polling: 15s
- **1M**: 1.000.000 pedidos | Lote: 10.000 | Polling: 15s
- **2M**: 2.000.000 pedidos | Lote: 15.000 | Polling: 15s

### Caso 2: Automação de Múltiplos Logins
- **Stack**: Python + Flask + Selenium + Chrome Headless
- **Capacidade**: Até 100 logins simultâneos
- **Target**: https://the-internet.herokuapp.com/login
- **Performance**: 30 workers paralelos com otimizações Chrome

**Funcionalidades:**
- Execução paralela de múltiplos logins
- Credenciais: `tomsmith` / `SuperSecretPassword!`
- Validação de redirecionamento para área segura
- Métricas detalhadas: tempo total, tempo médio, taxa de sucesso
- Throughput em logins/segundo

**Otimizações:**
- Chrome headless otimizado (sem imagens, plugins desabilitados)
- Page load strategy: eager (não aguarda recursos completos)
- 30 workers simultâneos (3x mais rápido)
- Timeout reduzido para melhor performance

## 🏗️ Arquitetura

```
┌─────────────────────────────────────────────────────────────┐
│                      Frontend (React)                        │
│                    http://localhost:3000                     │
└──────────────────────────┬──────────────────────────────────┘
                           │
           ┌───────────────┴───────────────┐
           │                               │
┌──────────▼──────────┐         ┌─────────▼──────────┐
│  Backend (Node.js)  │         │  Python Service    │
│   Port: 3001        │         │   Port: 5000       │
│                     │         │                    │
│  - Express API      │         │  - Flask API       │
│  - BullMQ Workers   │         │  - Selenium        │
└──────┬──────┬───────┘         └────────────────────┘
       │      │
       │      │
┌──────▼──┐ ┌▼────────┐
│ MongoDB │ │  Redis  │
│ Port:   │ │ Port:   │
│ 27017   │ │ 6379    │
└─────────┘ └─────────┘
```

## 🛠️ Tecnologias

| Componente | Tecnologia |
|-----------|-----------|
| **Backend** | Node.js 20, Express 4.x |
| **Filas** | BullMQ 5.x, Redis 7.x |
| **Database** | MongoDB 7.x, Mongoose |
| **Frontend** | React 18, Axios |
| **Automação** | Python 3.11, Selenium 4.x, Flask |
| **Containerização** | Docker, Docker Compose |
| **Web Server** | Nginx (frontend) |

## 📊 API Endpoints

### Caso 1: Pedidos

```http
POST /api/pedidos/gerar
Content-Type: application/json

{
  "totalPedidos": 1000000,
  "batchSize": 10000
}
```

```http
GET /api/pedidos/progresso
```

```http
POST /api/pedidos/cancelar
```

```http
POST /api/pedidos/reset
```

```http
GET /api/pedidos
```

### Caso 2: Logins

```http
POST /api/login/executar
Content-Type: application/json

{
  "quantidade": 10
}
```

## 🎮 Como Usar

### Caso 1 - Processamento de Pedidos

1. Acesse http://localhost:3000
2. Escolha um preset (1K, 10K, 100K, 1M, 2M) ou configure manualmente
3. Clique em "Executar Teste"
4. Acompanhe os logs detalhados em tempo real
5. Visualize métricas e progresso
6. Use "Reset Banco" para limpar e testar novamente

### Caso 2 - Automação de Logins

1. Acesse http://localhost:3000 e clique em "Caso de Teste 2"
2. Configure a quantidade de logins simultâneos (1-100)
3. Clique em "Executar Logins"
4. Aguarde a execução paralela
5. Visualize resultados detalhados na tabela

## 📈 Performance Esperada

### Caso 1: Processamento de Pedidos

| Preset | Pedidos | Geração | Processamento | Total Aprox. |
|--------|---------|---------|---------------|--------------|
| 1K     | 1.000   | ~1s     | ~2s           | ~3s          |
| 10K    | 10.000  | ~3s     | ~5s           | ~8s          |
| 100K   | 100.000 | ~15s    | ~30s          | ~45s         |
| 1M     | 1.000.000| ~60s   | ~90s          | ~2.5min      |
| 2M     | 2.000.000| ~120s  | ~180s         | ~5min        |

### Caso 2: Automação de Logins

| Logins | Workers | Tempo Estimado | Throughput |
|--------|---------|----------------|------------|
| 5      | 5       | ~15s           | 0.33/s     |
| 10     | 10      | ~15s           | 0.67/s     |
| 30     | 30      | ~20s           | 1.5/s      |
| 50     | 30      | ~30s           | 1.67/s     |
| 100    | 30      | ~60s           | 1.67/s     |

## 🔧 Configuração Avançada

### Variáveis de Ambiente

**Backend:**
```env
MONGODB_URI=mongodb://mongodb:27017/pedidos
REDIS_HOST=redis
REDIS_PORT=6379
PORT=3001
```

**Frontend:**
```env
REACT_APP_API_URL=http://localhost:3001
```

### Configuração de Performance

**BullMQ Workers:**
- Concurrency: 1.000
- Rate Limiter: 5.000 jobs/segundo
- Write Concern: w:0 (máxima velocidade)

**Selenium:**
- Max Workers: 30
- Timeouts: 8s (otimizado)
- Page Load Strategy: eager
- Headless: new (Chrome otimizado)

## 📦 Estrutura do Projeto

```
developer/
├── backend/
│   ├── models/          # Mongoose models
│   ├── routes/          # API routes
│   ├── server.js        # Express server
│   └── Dockerfile
├── frontend/
│   ├── public/
│   ├── src/
│   │   ├── components/  # React components
│   │   ├── App.js
│   │   └── index.js
│   ├── nginx.conf
│   └── Dockerfile
├── python-service/
│   ├── app.py           # Flask + Selenium
│   ├── requirements.txt
│   └── Dockerfile
└── docker-compose.yml
```

## 🐳 Serviços Docker

| Serviço | Porta | Descrição |
|---------|-------|-----------|
| frontend | 3000 | React app via Nginx |
| backend | 3001 | Node.js API |
| python-service | 5000 | Flask + Selenium |
| mongodb | 27017 | Banco de dados |
| redis | 6379 | Fila de mensagens |

## 🔍 Logs Detalhados

Os logs do Caso 1 incluem:
- Estado inicial com distribuição de pedidos por tier
- Incrementos (+delta) a cada atualização
- Progresso total e por categoria (VIP/Normal)
- Percentuais em tempo real
- Sumário final completo

## 🛑 Comandos Docker

```bash
# Iniciar serviços
docker-compose up -d

# Ver logs
docker-compose logs -f

# Ver logs de um serviço específico
docker-compose logs -f backend

# Parar serviços
docker-compose down

# Parar e remover volumes
docker-compose down -v

# Rebuild completo
docker-compose up --build --force-recreate
```

## 🧪 Testes

O sistema foi testado e validado para:
- ✅ Processamento de 1M+ pedidos
- ✅ Priorização correta (VIP primeiro)
- ✅ 100 logins simultâneos
- ✅ Métricas precisas e em tempo real
- ✅ Interface responsiva e informativa
- ✅ Reset e cancelamento funcionais

## 📝 Notas Técnicas

- MongoDB configurado para write concern baixo (performance)
- Redis usado apenas para BullMQ (sem persistência necessária)
- Frontend otimizado com Nginx para produção
- Selenium com Chrome headless otimizado
- Auto-remoção de jobs completados para economizar memória

## 🎯 Demonstração

Sistema pronto para demonstração técnica, incluindo:
- Interface moderna e intuitiva
- Logs detalhados em tempo real
- Métricas precisas de performance
- Configuração flexível via presets
- Arquitetura escalável e profissional

---

**Desenvolvido para demonstração técnica**
