import { sequelize } from './config/database.js';
import { logger } from './shared/utils/logger.js';
import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';
import { User, ContractTemplate } from './database/models/index.js';

async function seed() {
  try {
    logger.info('Starting database seed...');

    // Sync database first
    await sequelize.sync({ force: true });
    logger.info('Database synced');

    // Seed Admin User
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('@J07202531g', salt);

    const adminUser = await User.create({
      id: uuidv4(),
      name: 'Jeniffer Lemes',
      email: 'jenifferlemes@gmail.com',
      password_hash: passwordHash,
      role: 'admin',
      is_active: true,
    });
    logger.info('Created admin user: Jeniffer Lemes');

    // Seed Contract Templates
    const templates = await ContractTemplate.bulkCreate([
      {
        id: uuidv4(),
        name: 'Padrão',
        description: 'Modelo padrão de contrato de honorários advocatícios',
        blocks_schema: [
          { type: 'contratante', order: 0, required: true },
          { type: 'contratado', order: 1, required: true },
          { type: 'objeto', order: 2, required: true },
          { type: 'honorarios', order: 3, required: true },
          { type: 'valor_causa', order: 4, required: false },
          { type: 'pagamento', order: 5, required: false },
          { type: 'prazo', order: 6, required: false },
          { type: 'rescisao', order: 7, required: false },
          { type: 'foro', order: 8, required: false },
          { type: 'clausulas', order: 9, required: false },
        ],
        is_default: true,
        created_by: adminUser.id,
      },
      {
        id: uuidv4(),
        name: 'Trabalhista',
        description: 'Modelo para causas trabalhistas',
        blocks_schema: [
          { type: 'contratante', order: 0, required: true },
          { type: 'contratado', order: 1, required: true },
          { type: 'objeto', order: 2, required: true },
          { type: 'honorarios', order: 3, required: true },
          { type: 'pagamento', order: 4, required: false },
          { type: 'prazo', order: 5, required: false },
          { type: 'foro', order: 6, required: false },
        ],
        is_default: false,
        created_by: adminUser.id,
      },
      {
        id: uuidv4(),
        name: 'Cível',
        description: 'Modelo para causas cíveis',
        blocks_schema: [
          { type: 'contratante', order: 0, required: true },
          { type: 'contratado', order: 1, required: true },
          { type: 'objeto', order: 2, required: true },
          { type: 'honorarios', order: 3, required: true },
          { type: 'valor_causa', order: 4, required: true },
          { type: 'pagamento', order: 5, required: false },
          { type: 'prazo', order: 6, required: false },
          { type: 'rescisao', order: 7, required: false },
          { type: 'foro', order: 8, required: true },
          { type: 'clausulas', order: 9, required: false },
        ],
        is_default: false,
        created_by: adminUser.id,
      },
      {
        id: uuidv4(),
        name: 'Previdenciário',
        description: 'Modelo para causas previdenciárias',
        blocks_schema: [
          { type: 'contratante', order: 0, required: true },
          { type: 'contratado', order: 1, required: true },
          { type: 'objeto', order: 2, required: true },
          { type: 'honorarios', order: 3, required: true },
          { type: 'pagamento', order: 4, required: false },
          { type: 'prazo', order: 5, required: false },
          { type: 'foro', order: 6, required: false },
          { type: 'clausulas', order: 7, required: false },
        ],
        is_default: false,
        created_by: adminUser.id,
      },
    ]);
    logger.info(`Created ${templates.length} contract templates`);

    logger.info('Database seeded successfully!');
    logger.info('---');
    logger.info('Admin login: jenifferlemes@gmail.com');
    logger.info('Admin password: @J07202531g');
    logger.info('---');

    process.exit(0);
  } catch (error) {
    logger.error(error, 'Failed to seed database');
    process.exit(1);
  }
}

seed();
