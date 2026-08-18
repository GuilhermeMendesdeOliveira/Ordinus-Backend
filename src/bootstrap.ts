import { sequelize } from './config/database.js';
import './database/models/index.js';
import bcrypt from 'bcryptjs';
import { v4 as uuidv4 } from 'uuid';
import User from './database/models/User.js';
import { logger } from './shared/utils/logger.js';

async function seedAdmin() {
  const email = 'jenifferlemesadvocacia@gmail.com';
  const existing = await User.findOne({ where: { email } });

  const salt = await bcrypt.genSalt(12);
  const passwordHash = await bcrypt.hash('@J07202531g', salt);

  if (existing) {
    await existing.update({ password_hash: passwordHash });
    logger.info('Admin user password updated');
    return;
  }

  await User.create({
    id: uuidv4(),
    name: 'Jeniffer Lemes',
    email,
    password_hash: passwordHash,
    role: 'admin',
    is_active: true,
  });

  logger.info('Admin user created successfully');
}

async function bootstrap() {
  try {
    await sequelize.authenticate();
    logger.info('Database connection established');

    await sequelize.sync();
    logger.info('Database synced');

    await seedAdmin();
  } catch (error) {
    logger.error(error, 'Bootstrap failed');
    process.exit(1);
  }
}

bootstrap();
