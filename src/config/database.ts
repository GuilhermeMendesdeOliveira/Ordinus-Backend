import { Sequelize } from 'sequelize';
import { env } from './env.js';
import { logger } from '../shared/utils/logger.js';

let sequelize: Sequelize;

if (env.DB_DIALECT === 'sqlite') {
  sequelize = new Sequelize({
    dialect: 'sqlite',
    storage: env.DB_STORAGE || './data/ordinus-dev.sqlite',
    logging: (msg) => logger.debug(msg),
    define: {
      timestamps: true,
      underscored: true,
      createdAt: 'created_at',
      updatedAt: 'updated_at',
    },
  });
} else {
  sequelize = new Sequelize(
    env.DB_NAME || 'ordinus',
    env.DB_USER || 'postgres',
    env.DB_PASSWORD || '',
    {
      host: env.DB_HOST || 'localhost',
      port: env.DB_PORT || 5432,
      dialect: 'postgres',
      ssl: env.DB_SSL,
      dialectOptions: env.DB_SSL
        ? {
            ssl: {
              require: true,
              rejectUnauthorized: false,
            },
          }
        : {},
      logging: (msg) => logger.debug(msg),
      define: {
        timestamps: true,
        underscored: true,
        createdAt: 'created_at',
        updatedAt: 'updated_at',
      },
    }
  );
}

export { sequelize };
export default sequelize;
