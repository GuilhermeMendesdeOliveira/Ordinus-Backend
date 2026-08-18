# Ordinus Backend

Backend API for Ordinus - Law Firm Management System

## Stack

- **Runtime**: Node.js ≥ 20
- **Language**: TypeScript
- **Framework**: Express.js
- **Database**: SQLite (dev) / PostgreSQL (prod)
- **ORM**: Sequelize
- **Auth**: JWT (access + refresh tokens)
- **WebSocket**: ws
- **Validation**: Zod
- **Logging**: Pino

## Getting Started

### Prerequisites

- Node.js ≥ 20
- npm or yarn

### Installation

```bash
npm install
```

### Environment Variables

Copy `.env.example` to `.env` and configure:

```bash
cp .env.example .env
```

Key variables:
- `JWT_SECRET` - Secret for access tokens (min 32 chars)
- `JWT_REFRESH_SECRET` - Secret for refresh tokens (min 32 chars)
- `DB_DIALECT` - `sqlite` or `postgres`
- `DB_STORAGE` - Path for SQLite (dev only)

### Database Setup

```bash
# Seed database with demo data
npm run db:seed:demo
```

### Development

```bash
npm run dev
```

Server starts at `http://localhost:3001`

### Build

```bash
npm run build
npm start
```

## API Endpoints

### Auth
- `POST /api/v1/auth/login` - Staff login
- `POST /api/v1/auth/refresh` - Refresh tokens
- `POST /api/v1/auth/logout` - Logout
- `GET /api/v1/auth/me` - Current user
- `PUT /api/v1/auth/password` - Change password

### Portal Auth
- `POST /api/v1/portal/auth/login` - Client login
- `POST /api/v1/portal/auth/refresh` - Refresh tokens
- `POST /api/v1/portal/auth/logout` - Logout
- `GET /api/v1/portal/auth/me` - Current client

### Users
- `GET /api/v1/users` - List users
- `GET /api/v1/users/:id` - Get user
- `POST /api/v1/users` - Create user
- `PUT /api/v1/users/:id` - Update user
- `DELETE /api/v1/users/:id` - Delete user

### Clients
- `GET /api/v1/clients` - List clients
- `GET /api/v1/clients/:id` - Get client
- `POST /api/v1/clients` - Create client
- `PUT /api/v1/clients/:id` - Update client
- `DELETE /api/v1/clients/:id` - Delete client
- `GET /api/v1/clients/:id/processes` - Client processes
- `GET /api/v1/clients/:id/contracts` - Client contracts

### Processes
- `GET /api/v1/processes` - List processes
- `GET /api/v1/processes/:id` - Get process
- `POST /api/v1/processes` - Create process
- `PUT /api/v1/processes/:id` - Update process
- `DELETE /api/v1/processes/:id` - Delete process
- `GET /api/v1/processes/:id/documents` - Process documents
- `GET /api/v1/processes/:id/movements` - Process movements
- `POST /api/v1/processes/:id/movements` - Add movement

### Contracts
- `GET /api/v1/contracts` - List contracts
- `GET /api/v1/contracts/:id` - Get contract
- `POST /api/v1/contracts` - Create contract
- `PUT /api/v1/contracts/:id` - Update contract
- `DELETE /api/v1/contracts/:id` - Delete contract
- `PATCH /api/v1/contracts/:id/status` - Update status
- `POST /api/v1/contracts/:id/sign` - Sign contract
- `GET /api/v1/contracts/:id/pdf` - Generate PDF

### Templates
- `GET /api/v1/templates` - List templates
- `GET /api/v1/templates/:id` - Get template
- `POST /api/v1/templates` - Create template
- `PUT /api/v1/templates/:id` - Update template
- `DELETE /api/v1/templates/:id` - Delete template

### Deadlines
- `GET /api/v1/deadlines` - List deadlines
- `GET /api/v1/deadlines/:id` - Get deadline
- `POST /api/v1/deadlines` - Create deadline
- `PUT /api/v1/deadlines/:id` - Update deadline
- `DELETE /api/v1/deadlines/:id` - Delete deadline
- `GET /api/v1/deadlines/upcoming` - Upcoming deadlines
- `GET /api/v1/deadlines/overdue` - Overdue deadlines

### Notifications
- `GET /api/v1/notifications` - List notifications
- `PATCH /api/v1/notifications/:id/read` - Mark as read
- `PATCH /api/v1/notifications/read-all` - Mark all as read
- `GET /api/v1/notifications/unread-count` - Unread count

### Dashboard
- `GET /api/v1/dashboard/kpis` - KPIs
- `GET /api/v1/dashboard/recent-clients` - Recent clients
- `GET /api/v1/dashboard/process-distribution` - Process distribution
- `GET /api/v1/dashboard/upcoming-activities` - Upcoming activities

### Portal (Client)
- `GET /api/v1/portal/dashboard` - Client dashboard
- `GET /api/v1/portal/processes` - Client processes
- `GET /api/v1/portal/processes/:id` - Process details
- `GET /api/v1/portal/contracts` - Client contracts
- `GET /api/v1/portal/contracts/:id` - Contract details
- `POST /api/v1/portal/contracts/:id/sign` - Sign contract
- `GET /api/v1/portal/notifications` - Client notifications
- `PATCH /api/v1/portal/notifications/:id/read` - Mark as read
- `PATCH /api/v1/portal/notifications/read-all` - Mark all as read
- `GET /api/v1/portal/notifications/unread-count` - Unread count

## Authentication

### Staff Login
```bash
curl -X POST http://localhost:3001/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email": "jeniffer@advocacia.com", "password": "123456"}'
```

### Client Portal Login
```bash
curl -X POST http://localhost:3001/api/v1/portal/auth/login \
  -H "Content-Type: application/json" \
  -d '{"cpf_cnpj": "12.345.678/0001-90", "password": "123456"}'
```

### Using Token
```bash
curl http://localhost:3001/api/v1/auth/me \
  -H "Authorization: Bearer YOUR_ACCESS_TOKEN"
```

## Demo Users

| Name | Email | Role | Password |
|------|-------|------|----------|
| Jeniffer Lemes | jeniffer@advocacia.com | admin | 123456 |
| Rafael Mendes | rafael@advocacia.com | advogado | 123456 |
| Helena Aragão | helena@advocacia.com | advogado | 123456 |
| Vitor Salles | vitor@advocacia.com | estagiario | 123456 |

## Demo Clients

| Name | CPF/CNPJ | Portal Access |
|------|----------|---------------|
| Construtora Vale Norte | 12.345.678/0001-90 | Yes |
| Instituto Villa Bela | 23.456.789/0001-01 | Yes |
| Grupo Aurora Holdings | 34.567.890/0001-12 | No |
| Marina Duarte Participações | 123.456.789-00 | No |

## Project Structure

```
ordinus-backend/
├── src/
│   ├── config/          # Configuration files
│   ├── database/        # Models, migrations, seeders
│   ├── modules/         # Feature modules
│   │   ├── auth/        # Authentication
│   │   ├── users/       # User management
│   │   ├── clients/     # Client management
│   │   ├── processes/   # Legal processes
│   │   ├── contracts/   # Contracts
│   │   ├── templates/   # Contract templates
│   │   ├── deadlines/   # Legal deadlines
│   │   ├── notifications/
│   │   ├── portal/      # Client portal
│   │   └── dashboard/   # KPIs and analytics
│   ├── shared/          # Shared utilities
│   │   ├── middleware/  # Express middlewares
│   │   ├── types/       # TypeScript types
│   │   ├── utils/       # Utility functions
│   │   └── constants/   # Constants
│   ├── jobs/            # Background jobs
│   └── websocket/       # WebSocket server
├── tests/               # Tests
└── data/                # SQLite database
```

## Testing

```bash
# Run tests
npm test

# Run tests once
npm run test:run
```

## License

Private - Ordinus © 2026
