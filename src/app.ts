import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import { createServer } from 'http';
import { env } from './config/env.js';
import { corsConfig } from './config/cors.js';
import { sequelize } from './config/database.js';
import { logger } from './shared/utils/logger.js';
import { errorHandler } from './shared/middleware/errorHandler.js';
import { globalRateLimit } from './shared/middleware/rateLimit.js';
import { wsManager } from './websocket/ws.server.js';
import { initializeScheduler } from './jobs/scheduler.js';

// Import models to set up associations
import './database/models/index.js';

// Import routes
import authRoutes from './modules/auth/auth.routes.js';
import portalAuthRoutes from './modules/auth/portal.routes.js';
import usersRoutes from './modules/users/users.routes.js';
import clientsRoutes from './modules/clients/clients.routes.js';
import processesRoutes from './modules/processes/processes.routes.js';
import contractsRoutes from './modules/contracts/contracts.routes.js';
import templatesRoutes from './modules/templates/templates.routes.js';
import deadlinesRoutes from './modules/deadlines/deadlines.routes.js';
import notificationsRoutes from './modules/notifications/notifications.routes.js';
import dashboardRoutes from './modules/dashboard/dashboard.routes.js';
import portalRoutes from './modules/portal/portal.routes.js';
import customBlocksRoutes from './modules/custom-blocks/custom-blocks.routes.js';
import customClausesRoutes from './modules/custom-clauses/custom-clauses.routes.js';

const app = express();

// Security middleware
app.use(helmet());
app.use(cors(corsConfig));
app.use(globalRateLimit);

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Request logging
app.use((req, res, next) => {
  const start = Date.now();

  res.on('finish', () => {
    const duration = Date.now() - start;
    logger.info({
      method: req.method,
      url: req.url,
      status: res.statusCode,
      duration: `${duration}ms`,
    });
  });

  next();
});

// Health check endpoint
app.get('/health', (req, res) => {
  res.json({
    success: true,
    data: {
      status: 'healthy',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    },
  });
});

// API routes
app.use(`${env.API_PREFIX}/auth`, authRoutes);
app.use(`${env.API_PREFIX}/portal/auth`, portalAuthRoutes);
app.use(`${env.API_PREFIX}/portal`, portalRoutes);
app.use(`${env.API_PREFIX}/users`, usersRoutes);
app.use(`${env.API_PREFIX}/clients`, clientsRoutes);
app.use(`${env.API_PREFIX}/processes`, processesRoutes);
app.use(`${env.API_PREFIX}/contracts`, contractsRoutes);
app.use(`${env.API_PREFIX}/templates`, templatesRoutes);
app.use(`${env.API_PREFIX}/deadlines`, deadlinesRoutes);
app.use(`${env.API_PREFIX}/notifications`, notificationsRoutes);
app.use(`${env.API_PREFIX}/dashboard`, dashboardRoutes);
app.use(`${env.API_PREFIX}/custom-blocks`, customBlocksRoutes);
app.use(`${env.API_PREFIX}/custom-clauses`, customClausesRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Rota ${req.method} ${req.url} não encontrada`,
    },
  });
});

// Error handler
app.use(errorHandler);

// Start server
async function start() {
  try {
    // Test database connection
    await sequelize.authenticate();
    logger.info('Database connection established successfully');

    // Sync database in development (in production, use migrations)
    if (env.NODE_ENV === 'development') {
      await sequelize.sync({ alter: true });
      logger.info('Database synced (development mode)');
    }

    // Create HTTP server
    const server = createServer(app);

    // Initialize WebSocket server
    wsManager.initialize(server);

    // Initialize job scheduler
    initializeScheduler();

    // Start listening
    server.listen(env.PORT, () => {
      logger.info({
        port: env.PORT,
        env: env.NODE_ENV,
        apiPrefix: env.API_PREFIX,
        websocket: env.WS_ENABLED ? `ws://localhost:${env.PORT}${env.WS_PATH}` : 'disabled',
        jobs: 'active',
      }, `Server started on port ${env.PORT}`);
    });
  } catch (error) {
    logger.fatal(error, 'Failed to start server');
    process.exit(1);
  }
}

start();

export default app;
