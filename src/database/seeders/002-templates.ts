import { v4 as uuidv4 } from 'uuid';

export default {
  async up(queryInterface: any) {
    // Get admin user
    const users = await queryInterface.sequelize.query(
      'SELECT id, name FROM users WHERE role = \'admin\' LIMIT 1',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const admin = users[0];

    await queryInterface.bulkInsert('contract_templates', [
      {
        id: uuidv4(),
        name: 'Padrão',
        description: 'Modelo padrão de contrato de honorários advocatícios',
        blocks_schema: JSON.stringify([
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
        ]),
        is_default: true,
        created_by: admin?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Trabalhista',
        description: 'Modelo para causas trabalhistas',
        blocks_schema: JSON.stringify([
          { type: 'contratante', order: 0, required: true },
          { type: 'contratado', order: 1, required: true },
          { type: 'objeto', order: 2, required: true },
          { type: 'honorarios', order: 3, required: true },
          { type: 'pagamento', order: 4, required: false },
          { type: 'prazo', order: 5, required: false },
          { type: 'foro', order: 6, required: false },
        ]),
        is_default: false,
        created_by: admin?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Cível',
        description: 'Modelo para causas cíveis',
        blocks_schema: JSON.stringify([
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
        ]),
        is_default: false,
        created_by: admin?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface: any) {
    await queryInterface.bulkDelete('contract_templates', {});
  },
};
