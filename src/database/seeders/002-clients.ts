import { v4 as uuidv4 } from 'uuid';

export default {
  async up(queryInterface: any) {
    // Get user IDs for assignment
    const users = await queryInterface.sequelize.query(
      'SELECT id, name FROM users ORDER BY created_at ASC',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const rafael = users.find((u: any) => u.name === 'Rafael Mendes');
    const helena = users.find((u: any) => u.name === 'Helena Aragão');
    const vitor = users.find((u: any) => u.name === 'Vitor Salles');
    const camila = users.find((u: any) => u.name === 'Jeniffer Lemes');

    await queryInterface.bulkInsert('clients', [
      {
        id: uuidv4(),
        name: 'Construtora Vale Norte',
        cpf_cnpj: '12.345.678/0001-90',
        email: 'vale.norte@email.com',
        phone: '(11) 99999-1111',
        address_street: 'Rua Augusta',
        address_number: '1500',
        address_neighborhood: 'Consolação',
        address_city: 'São Paulo',
        address_uf: 'SP',
        address_zip: '01305-100',
        portal_access: true,
        status: 'active',
        assigned_user_id: rafael?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Instituto Villa Bela',
        cpf_cnpj: '23.456.789/0001-01',
        email: 'villa.bela@email.com',
        phone: '(11) 99999-2222',
        address_street: 'Av. Paulista',
        address_number: '1000',
        address_neighborhood: 'Bela Vista',
        address_city: 'São Paulo',
        address_uf: 'SP',
        address_zip: '01310-100',
        portal_access: true,
        status: 'active',
        assigned_user_id: helena?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Grupo Aurora Holdings',
        cpf_cnpj: '34.567.890/0001-12',
        email: 'aurora@email.com',
        phone: '(11) 99999-3333',
        address_street: 'Rua Oscar Freire',
        address_number: '500',
        address_neighborhood: 'Jardins',
        address_city: 'São Paulo',
        address_uf: 'SP',
        address_zip: '01426-000',
        portal_access: false,
        status: 'active',
        assigned_user_id: vitor?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        name: 'Marina Duarte Participações',
        cpf_cnpj: '123.456.789-00',
        rg: '12.345.678-9',
        email: 'marina@email.com',
        phone: '(11) 99999-4444',
        address_street: 'Rua Bela Cintra',
        address_number: '300',
        address_neighborhood: 'Cerqueira César',
        address_city: 'São Paulo',
        address_uf: 'SP',
        address_zip: '01415-000',
        portal_access: false,
        status: 'active',
        assigned_user_id: camila?.id,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface: any) {
    await queryInterface.bulkDelete('clients', {});
  },
};
