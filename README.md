<div align="center">

# ⚖️ Ordinus Backend

### Sistema de Gestão Jurídica para Escritórios de Advocacia

<p align="center">
  <img src="https://img.shields.io/badge/Version-1.0.0-blue?style=for-the-badge&logo=semver&logoColor=white" alt="Version"/>
  <img src="https://img.shields.io/badge/Node.js-22-green?style=for-the-badge&logo=node.js&logoColor=white" alt="Node.js"/>
  <img src="https://img.shields.io/badge/TypeScript-5.7-blue?style=for-the-badge&logo=typescript&logoColor=white" alt="TypeScript"/>
  <img src="https://img.shields.io/badge/Express-4.21-black?style=for-the-badge&logo=express&logoColor=white" alt="Express"/>
  <img src="https://img.shields.io/badge/PostgreSQL-16-blue?style=for-the-badge&logo=postgresql&logoColor=white" alt="PostgreSQL"/>
  <img src="https://img.shields.io/badge/License-MIT-green?style=for-the-badge" alt="License"/>
</p>

<p align="center">
  API RESTful robusta e escalável para gerenciamento completo de processos jurídicos, clientes, contratos e prazos advocatícios.
</p>

<br/>

<p align="center">
  <a href="#-tecnologias">Tecnologias</a> •
  <a href="#-arquitetura">Arquitetura</a> •
  <a href="#-features">Features</a> •
  <a href="#-api-endpoints">API</a> •
  <a href="#-como-executar">Como Executar</a> •
  <a href="#-deploy">Deploy</a>
</p>

<br/>

---

</div>

## 📋 Sumário

- [Tecnologias](#-tecnologias)
- [Arquitetura](#-arquitetura)
- [Features](#-features)
- [Modelos de Dados](#-modelos-de-dados)
- [API Endpoints](#-api-endpoints)
- [WebSocket](#-websocket)
- [Jobs Agendados](#-jobs-agendados)
- [Como Executar](#-como-executar)
- [Variáveis de Ambiente](#-variáveis-de-ambiente)
- [Deploy](#-deploy)
- [Estrutura do Projeto](#-estrutura-do-projeto)
- [Licença](#-licença)

---

## 🚀 Tecnologias

<div align="center">

### Core

| Tecnologia | Versão | Descrição |
|:---:|:---:|---|
| ![Node.js](https://img.shields.io/badge/-Node.js-339933?style=flat-square&logo=node.js&logoColor=white) | `22` | Runtime JavaScript |
| ![TypeScript](https://img.shields.io/badge/-TypeScript-3178C6?style=flat-square&logo=typescript&logoColor=white) | `5.7` | Linguagem com tipagem estática |
| ![Express](https://img.shields.io/badge/-Express-000000?style=flat-square&logo=express&logoColor=white) | `4.21` | Framework web |
| ![Sequelize](https://img.shields.io/badge/-Sequelize-52B0E7?style=flat-square&logo=sequelize&logoColor=white) | `6.37` | ORM para banco de dados |
| ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL-4169E1?style=flat-square&logo=postgresql&logoColor=white) | `16` | Banco de dados relacional |

### Segurança & Autenticação

| Biblioteca | Descrição |
|---|---|
| `jsonwebtoken` | Autenticação JWT com access e refresh tokens |
| `bcryptjs` | Hash de senhas com salt |
| `helmet` | Headers de segurança HTTP |
| `express-rate-limit` | Proteção contra brute-force |
| `cors` | Controle de acesso cross-origin |

### Infraestrutura

| Biblioteca | Descrição |
|---|---|
| `ws` | WebSocket para comunicação em tempo real |
| `bullmq` | Filas de jobs com Redis |
| `ioredis` | Cliente Redis |
| `pino` | Logger de alta performance |
| `zod` | Validação de schemas |

### Integrações

| Serviço | Descrição |
|---|---|
| `@aws-sdk/client-s3` | Upload de documentos (S3/R2) |
| `@sendgrid/mail` | Envio de e-mails transacionais |
| DataJud API | Consulta pública de processos judiciais |

</div>

---

## 🏗️ Arquitetura

<div align="center">

```
┌─────────────────────────────────────────────────────────────────┐
│                        CLIENTE (Frontend)                        │
└──────────────────────────────┬──────────────────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │   Express Server    │
                    │   (Port 3000)       │
                    └──────────┬──────────┘
                               │
        ┌──────────────────────┼──────────────────────┐
        │                      │                      │
┌───────▼───────┐    ┌────────▼────────┐    ┌────────▼────────┐
│   Middleware   │    │   WebSocket     │    │   Job Scheduler │
│  - Helmet     │    │   (ws)          │    │   - Deadlines   │
│  - CORS       │    │  - Real-time    │    │   - DataJud     │
│  - Rate Limit │    │  - Heartbeat    │    │                 │
│  - JWT Auth   │    │                 │    │                 │
└───────┬───────┘    └────────┬────────┘    └────────┬────────┘
        │                     │                      │
        └──────────────────────┼──────────────────────┘
                               │
                    ┌──────────▼──────────┐
                    │    Sequelize ORM    │
                    └──────────┬──────────┘
                               │
              ┌────────────────┼────────────────┐
              │                │                │
     ┌────────▼────────┐ ┌────▼─────┐ ┌────────▼────────┐
     │   PostgreSQL    │ │  Redis   │ │  S3 / R2 Storage│
     │   (Database)    │ │  (Cache) │ │  (Documents)    │
     └─────────────────┘ └──────────┘ └─────────────────┘
```

</div>

### Padrões Utilizados

- **Clean Architecture** — Separação clara entre domínio, aplicação e infraestrutura
- **Repository Pattern** — Abstração do acesso a dados
- **Middleware Pattern** — Pipeline de processamento de requisições
- **Service Layer** — Lógica de negócio isolada dos controllers
- **DTOs com Zod** — Validação rigorosa de entrada de dados

---

## ✨ Features

<div align="center">

| Módulo | Descrição |
|:---:|---|
| 🔐 **Autenticação** | Login com JWT, refresh tokens, recuperação de senha |
| 👥 **Usuários** | Gestão de advogados, estagiários e administradores |
| 👤 **Clientes** | Cadastro completo com portal dedicado |
| ⚖️ **Processos** | Acompanhamento completo com movimentações e documentos |
| 📝 **Contratos** | Editor com blocos customizáveis e assinatura digital |
| 📋 **Templates** | Modelos reutilizáveis de contratos |
| 📅 **Prazos** | Controle de prazos com alertas automáticos |
| 🔔 **Notificações** | Sistema de notificações em tempo real |
| 📊 **Dashboard** | Métricas e indicadores do escritório |
| 🌐 **Portal** | Área exclusiva para clientes acompanharem seus casos |
| 🧩 **Blocos Customizáveis** | Configuração flexível de cláusulas contratuais |
| ⚡ **WebSocket** | Atualizações em tempo real |
| 🔄 **Jobs Agendados** | Verificação automática de prazos e sync DataJud |

</div>

---

## 📦 Modelos de Dados

<div align="center">

```
┌─────────────┐     ┌─────────────┐     ┌─────────────────┐
│    User      │────▶│   Client    │────▶│    Process      │
│             │     │             │     │                 │
│ - name      │     │ - name      │     │ - number        │
│ - email     │     │ - cpf_cnpj  │     │ - court         │
│ - role      │     │ - email     │     │ - status        │
│ - is_active │     │ - phone     │     │ - area          │
└─────────────┘     └─────────────┘     └────────┬────────┘
                                                 │
       ┌─────────────────────────────────────────┼──────────────────┐
       │                    │                    │                  │
┌──────▼──────┐    ┌────────▼────────┐   ┌──────▼──────┐   ┌──────▼──────┐
│  Document   │    │   Movement     │   │  Deadline   │   │  Contract   │
│             │    │                │   │             │   │             │
│ - name      │    │ - description  │   │ - type      │   │ - title     │
│ - type      │    │ - date         │   │ - due_date  │   │ - status    │
│ - url       │    │ - category     │   │ - status    │   │ - blocks[]  │
└─────────────┘    └────────────────┘   └─────────────┘   └─────────────┘
```

</div>

---

## 🔌 API Endpoints

<div align="center">

### Base URL: `/api/v1`

</div>

<details>
<summary><b>🔐 Autenticação</b></summary>

```
POST   /auth/login              # Login do usuário
POST   /auth/register           # Registro de novo usuário
POST   /auth/refresh            # Renovar access token
POST   /auth/logout             # Logout (invalida refresh token)
POST   /auth/forgot-password    # Solicitar recuperação de senha
POST   /auth/reset-password     # Redefinir senha com token

POST   /portal/auth/login       # Login do cliente (portal)
POST   /portal/auth/logout      # Logout do cliente
GET    /portal/auth/me          # Dados do cliente logado
```

</details>

<details>
<summary><b>👥 Usuários</b></summary>

```
GET    /users                   # Listar todos os usuários
GET    /users/:id               # Buscar usuário por ID
POST   /users                   # Criar novo usuário
PUT    /users/:id               # Atualizar usuário
DELETE /users/:id               # Desativar usuário
```

</details>

<details>
<summary><b>👤 Clientes</b></summary>

```
GET    /clients                  # Listar clientes (com filtros)
GET    /clients/:id              # Buscar cliente por ID
POST   /clients                  # Criar novo cliente
PUT    /clients/:id              # Atualizar cliente
DELETE /clients/:id              # Desativar cliente
```

</details>

<details>
<summary><b>⚖️ Processos</b></summary>

```
GET    /processes                # Listar processos (com filtros)
GET    /processes/:id            # Buscar processo com detalhes
POST   /processes                # Criar novo processo
PUT    /processes/:id            # Atualizar processo
DELETE /processes/:id            # Arquivar processo
POST   /processes/:id/documents  # Adicionar documento
POST   /processes/:id/movements  # Registrar movimentação
```

</details>

<details>
<summary><b>📝 Contratos</b></summary>

```
GET    /contracts                # Listar contratos
GET    /contracts/:id            # Buscar contrato com blocos
POST   /contracts                # Criar novo contrato
PUT    /contracts/:id            # Atualizar contrato
DELETE /contracts/:id            # Remover contrato
POST   /contracts/:id/sign       # Assinar contrato
```

</details>

<details>
<summary><b>📋 Templates</b></summary>

```
GET    /templates                # Listar templates
GET    /templates/:id            # Buscar template
POST   /templates                # Criar template
PUT    /templates/:id            # Atualizar template
DELETE /templates/:id            # Remover template
```

</details>

<details>
<summary><b>📅 Prazos</b></summary>

```
GET    /deadlines                # Listar prazos
GET    /deadlines/upcoming       # Próximos prazos
GET    /deadlines/overdue        # Prazos vencidos
POST   /deadlines                # Criar prazo
PUT    /deadlines/:id            # Atualizar prazo
PATCH  /deadlines/:id/complete   # Marcar como concluído
DELETE /deadlines/:id            # Remover prazo
```

</details>

<details>
<summary><b>🔔 Notificações</b></summary>

```
GET    /notifications            # Listar notificações
GET    /notifications/unread     # Não lidas
PATCH  /notifications/:id/read   # Marcar como lida
PATCH  /notifications/read-all   # Marcar todas como lidas
DELETE /notifications/:id        # Remover notificação
```

</details>

<details>
<summary><b>📊 Dashboard</b></summary>

```
GET    /dashboard/stats          # Estatísticas gerais
GET    /dashboard/charts         # Dados para gráficos
GET    /dashboard/recent         # Atividades recentes
```

</details>

<details>
<summary><b>🌐 Portal (Cliente)</b></summary>

```
GET    /portal/profile           # Perfil do cliente
GET    /portal/processes         # Processos do cliente
GET    /portal/processes/:id     # Detalhes do processo
GET    /portal/contracts         # Contratos do cliente
GET    /portal/contracts/:id     # Detalhes do contrato
POST   /portal/contracts/:id/sign # Assinar contrato
GET    /portal/notifications     # Notificações
```

</details>

<details>
<summary><b>🧩 Customização</b></summary>

```
GET    /custom-blocks            # Listar blocos customizados
POST   /custom-blocks            # Criar bloco
PUT    /custom-blocks/:id        # Atualizar bloco
DELETE /custom-blocks/:id        # Remover bloco

GET    /custom-clauses           # Listar cláusulas
POST   /custom-clauses           # Criar cláusula
PUT    /custom-clauses/:id       # Atualizar cláusula
DELETE /custom-clauses/:id       # Remover cláusula
```

</details>

---

## ⚡ WebSocket

Conexão em tempo real para atualizações instantâneas:

```javascript
const ws = new WebSocket('ws://localhost:3000/ws?token=YOUR_JWT_TOKEN');

ws.onmessage = (event) => {
  const { type, payload } = JSON.parse(event.data);
  
  switch (type) {
    case 'notification:new':
      // Nova notificação recebida
      break;
    case 'process:updated':
      // Processo atualizado
      break;
    case 'process:movement':
      // Nova movimentação no processo
      break;
    case 'contract:status':
      // Status do contrato alterado
      break;
    case 'deadline:warning':
      // Prazo próximo do vencimento
      break;
    case 'deadline:overdue':
      // Prazo vencido
      break;
  }
};
```

### Eventos Disponíveis

| Evento | Descrição |
|---|---|
| `connected` | Conexão estabelecida com sucesso |
| `notification:new` | Nova notificação criada |
| `notification:read` | Notificação marcada como lida |
| `process:updated` | Dados do processo alterados |
| `process:movement` | Nova movimentação registrada |
| `contract:status` | Status do contrato alterado |
| `deadline:warning` | Prazo próximo do vencimento (1h) |
| `deadline:overdue` | Prazo vencido |

---

## 🔄 Jobs Agendados

| Job | Intervalo | Descrição |
|---|---|---|
| `deadline-check` | 1 hora | Verifica prazos próximos e vencidos, envia notificações |
| `datajud-sync` | 6 horas | Sincroniza movimentações do DataJud com processos |

---

## 🛠️ Como Executar

### Pré-requisitos

- ![Node.js](https://img.shields.io/badge/-Node.js%20%3E%3D%2022-339933?style=flat-square&logo=node.js&logoColor=white)
- ![PostgreSQL](https://img.shields.io/badge/-PostgreSQL%20%3E%3D%2014-4169E1?style=flat-square&logo=postgresql&logoColor=white)
- ![Redis](https://img.shields.io/badge/-Redis%20(optional)-DC382D?style=flat-square&logo=redis&logoColor=white)

### Instalação

```bash
# 1. Clone o repositório
git clone https://github.com/seu-usuario/ordinus-backend.git
cd ordinus-backend

# 2. Instale as dependências
npm install

# 3. Configure as variáveis de ambiente
cp .env.example .env
# Edite o .env com suas credenciais

# 4. Execute as migrations
npm run db:migrate

# 5. Execute os seeds (cria usuário admin)
npm run db:seed

# 6. Inicie o servidor
npm run dev
```

### Scripts Disponíveis

<div align="center">

| Script | Descrição |
|:---:|---|
| `npm run dev` | Inicia em modo desenvolvimento com hot-reload |
| `npm run build` | Compila TypeScript para JavaScript |
| `npm start` | Inicia em modo produção |
| `npm run db:migrate` | Executa migrations do banco |
| `npm run db:seed` | Executa seeds (dados iniciais) |
| `npm run db:reset` | Reseta banco e re-executa tudo |
| `npm test` | Executa testes em modo watch |
| `npm run test:run` | Executa testes uma vez |
| `npm run lint` | Verifica código com ESLint |
| `npm run format` | Formata código com Prettier |

</div>

---

## 🔧 Variáveis de Ambiente

<details>
<summary><b>Clique para expandir todas as variáveis</b></summary>

```env
# ============================================
# SERVIDOR
# ============================================
NODE_ENV=development          # development | production | test
PORT=3000                     # Porta do servidor
API_PREFIX=/api/v1            # Prefixo da API

# ============================================
# BANCO DE DADOS
# ============================================
DB_DIALECT=postgres           # sqlite | postgres
DB_HOST=localhost             # Host do PostgreSQL
DB_PORT=5432                  # Porta do PostgreSQL
DB_NAME=ordinusdb             # Nome do banco
DB_USER=ordinus               # Usuário do banco
DB_PASSWORD=sua_senha         # Senha do banco
DB_SSL=false                  # Usar SSL

# ============================================
# JWT (mínimo 32 caracteres cada)
# ============================================
JWT_SECRET=seu-jwt-secret-aqui-min-32-chars
JWT_REFRESH_SECRET=seu-refresh-secret-aqui-min-32
JWT_ACCESS_EXPIRY=15m         # Duração do access token
JWT_REFRESH_EXPIRY=7d         # Duração do refresh token

# ============================================
# CORS
# ============================================
CORS_ORIGIN=http://localhost:3000
CORS_CREDENTIALS=true

# ============================================
# RATE LIMITING
# ============================================
RATE_LIMIT_WINDOW_MS=900000   # 15 minutos
RATE_LIMIT_MAX=100            # Requisições por janela

# ============================================
# E-MAIL (SendGrid ou Resend)
# ============================================
EMAIL_PROVIDER=sendgrid       # sendgrid | resend
SENDGRID_API_KEY=sua-chave
EMAIL_FROM=nao-responder@seudominio.com

# ============================================
# STORAGE (S3 ou Cloudflare R2)
# ============================================
STORAGE_PROVIDER=r2           # s3 | r2
AWS_ACCESS_KEY_ID=sua-chave
AWS_SECRET_ACCESS_KEY=seu-secret
AWS_REGION=auto
AWS_BUCKET_NAME=ordinus-documents

# ============================================
# DATAJUD
# ============================================
DATAJUD_API_URL=https://api-publica.datajud.cnj.jus.br
DATAJUD_API_KEY=sua-chave

# ============================================
# REDIS
# ============================================
REDIS_URL=redis://localhost:6379

# ============================================
# WEBSOCKET
# ============================================
WS_ENABLED=true
WS_PATH=/ws

# ============================================
# LOGGING
# ============================================
LOG_LEVEL=debug               # fatal|error|warn|info|debug|trace
LOG_PRETTY=true               # Logs formatados (dev)
```

</details>

---

## 🐳 Deploy

### Docker

```bash
# Build da imagem
docker build -t ordinus-backend .

# Executar
docker run -p 3000:3000 --env-file .env ordinus-backend
```

### Coolify

1. Crie um novo recurso **Public Application**
2. Selecione o repositório Git
3. Configure **Build Pack** como `Dockerfile`
4. Adicione as variáveis de ambiente no painel
5. Configure **Port Exposes** como `3000`
6. Clique em **Deploy**

---

## 📁 Estrutura do Projeto

```
ordinus-backend/
├── src/
│   ├── config/                 # Configurações
│   │   ├── cors.ts             # Configuração CORS
│   │   ├── database.ts         # Conexão com banco
│   │   └── env.ts              # Validação de variáveis (Zod)
│   │
│   ├── database/
│   │   ├── models/             # Modelos Sequelize
│   │   └── seeders/            # Seeds do banco
│   │
│   ├── modules/                # Módulos da aplicação
│   │   ├── auth/               # Autenticação
│   │   ├── clients/            # Clientes
│   │   ├── contracts/          # Contratos
│   │   ├── custom-blocks/      # Blocos customizados
│   │   ├── custom-clauses/     # Cláusulas customizadas
│   │   ├── dashboard/          # Dashboard
│   │   ├── deadlines/          # Prazos
│   │   ├── documents/          # Documentos
│   │   ├── notifications/      # Notificações
│   │   ├── portal/             # Portal do cliente
│   │   ├── processes/          # Processos
│   │   ├── templates/          # Templates
│   │   └── users/              # Usuários
│   │
│   ├── shared/                 # Recursos compartilhados
│   │   ├── middleware/         # Middlewares
│   │   │   ├── auth.ts        # Autenticação JWT
│   │   │   ├── errorHandler.ts
│   │   │   ├── rateLimit.ts
│   │   │   ├── role.ts        # Controle de acesso
│   │   │   └── validate.ts    # Validação Zod
│   │   └── utils/             # Utilitários
│   │
│   ├── websocket/              # WebSocket
│   │   └── ws.server.ts
│   │
│   ├── jobs/                   # Jobs agendados
│   │   ├── scheduler.ts
│   │   └── schedulers/
│   │       ├── deadline.scheduler.ts
│   │       └── datajud.scheduler.ts
│   │
│   └── app.ts                  # Entry point
│
├── Dockerfile
├── entrypoint.sh
├── package.json
├── tsconfig.json
└── .env.example
```

---

## 📊 Health Check

```bash
curl http://localhost:3000/health
```

```json
{
  "success": true,
  "data": {
    "status": "healthy",
    "timestamp": "2026-08-18T12:00:00.000Z",
    "uptime": 3600
  }
}
```

---

## 🧪 Testes

```bash
# Executar em modo watch
npm test

# Executar uma vez
npm run test:run
```

---

## 📝 Licença

<div align="center">

Este projeto está sob a licença MIT. Veja o arquivo [LICENSE](LICENSE) para mais detalhes.

<br/>

---

<<<<<<< HEAD
### Desenvolvido com ❤️ por Jeniffer Lemes Advocacia
=======
### Desenvolvido por ®️ Guilherme Mendes de Oliveira
>>>>>>> 83ce60f131e15e062e18e1bd46320c3e93599d68

<p align="center">
  <img src="https://img.shields.io/badge/⚖️-Ordinus-1a1a2e?style=for-the-badge" alt="Ordinus"/>
</p>

</div>
