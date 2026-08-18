import { v4 as uuidv4 } from 'uuid';

export default {
  async up(queryInterface: any) {
    // Get client and user IDs
    const clients = await queryInterface.sequelize.query(
      'SELECT id, name FROM clients ORDER BY created_at ASC',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const users = await queryInterface.sequelize.query(
      'SELECT id, name FROM users ORDER BY created_at ASC',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const valeNorte = clients.find((c: any) => c.name === 'Construtora Vale Norte');
    const villaBela = clients.find((c: any) => c.name === 'Instituto Villa Bela');
    const aurora = clients.find((c: any) => c.name === 'Grupo Aurora Holdings');

    const rafael = users.find((u: any) => u.name === 'Rafael Mendes');
    const helena = users.find((u: any) => u.name === 'Helena Aragão');
    const vitor = users.find((u: any) => u.name === 'Vitor Salles');

    await queryInterface.bulkInsert('processes', [
      {
        id: uuidv4(),
        process_number: '0021458-77.2026',
        client_id: valeNorte?.id,
        area: 'civel',
        status: 'em_andamento',
        comarca: 'São Paulo',
        vara: '3ª Vara Cível',
        classe_judicial: 'Ação de Cobrança',
        valor_causa: 250000.00,
        notes: 'Ação de cobrança contra devedor solidário. Audiência de conciliação agendada para 15/09/2026.',
        assigned_user_id: rafael?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        process_number: '0021459-12.2026',
        client_id: valeNorte?.id,
        area: 'trabalhista',
        status: 'aguardando',
        notes: 'Reclamação trabalhista movida por ex-funcionário. Aguardando defesa.',
        assigned_user_id: rafael?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        process_number: '0018723-04.2026',
        client_id: villaBela?.id,
        area: 'previdenciaria',
        status: 'em_andamento',
        notes: 'Revisão de benefício previdenciário. Perícia médica agendada.',
        assigned_user_id: helena?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        process_number: '0014902-31.2026',
        client_id: aurora?.id,
        area: 'civel',
        status: 'prazo_critico',
        comarca: 'São Paulo',
        vara: '5ª Vara Empresarial',
        classe_judicial: 'Ação Ordinária',
        valor_causa: 1200000.00,
        notes: 'URGENTE: Prazo para contestação vence em 05/09/2026. Reunião com cliente agendada.',
        assigned_user_id: vitor?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface: any) {
    await queryInterface.bulkDelete('processes', {});
  },
};
