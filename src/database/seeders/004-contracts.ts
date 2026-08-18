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

    const rafael = users.find((u: any) => u.name === 'Rafael Mendes');
    const helena = users.find((u: any) => u.name === 'Helena Aragão');

    // Contract 1: Final (awaiting signature)
    const contract1Id = uuidv4();
    await queryInterface.bulkInsert('contracts', [
      {
        id: contract1Id,
        client_id: valeNorte?.id,
        status: 'final',
        created_by: rafael?.id,
        created_at: new Date('2026-08-10'),
        updated_at: new Date('2026-08-12'),
      },
      {
        id: uuidv4(),
        client_id: valeNorte?.id,
        status: 'signed',
        signed_at: new Date('2026-07-10'),
        signed_by_client_id: valeNorte?.id,
        created_by: helena?.id,
        created_at: new Date('2026-06-15'),
        updated_at: new Date('2026-07-10'),
      },
      {
        id: uuidv4(),
        client_id: villaBela?.id,
        status: 'draft',
        created_by: helena?.id,
        created_at: new Date('2026-08-01'),
        updated_at: new Date('2026-08-01'),
      },
    ]);

    // Add blocks for contract 1
    const block1Id = uuidv4();
    const block2Id = uuidv4();
    const block3Id = uuidv4();

    await queryInterface.bulkInsert('contract_blocks', [
      {
        id: block1Id,
        contract_id: contract1Id,
        type: 'contratante',
        order: 0,
        enabled: true,
        is_multiple: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: block2Id,
        contract_id: contract1Id,
        type: 'contratado',
        order: 1,
        enabled: true,
        is_multiple: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: block3Id,
        contract_id: contract1Id,
        type: 'objeto',
        order: 2,
        enabled: true,
        is_multiple: false,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);

    // Add fields for blocks
    await queryInterface.bulkInsert('contract_fields', [
      // Contratante fields
      {
        id: uuidv4(),
        block_id: block1Id,
        key: 'nome',
        label: 'Nome',
        type: 'text',
        value: 'Construtora Vale Norte Ltda.',
        required: true,
        order: 0,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        block_id: block1Id,
        key: 'cpfCnpj',
        label: 'CPF/CNPJ',
        type: 'text',
        value: '12.345.678/0001-90',
        required: true,
        order: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        block_id: block1Id,
        key: 'endereco',
        label: 'Endereço',
        type: 'text',
        value: 'Rua Augusta, 1500, Consolação, São Paulo/SP',
        required: true,
        order: 2,
        created_at: new Date(),
        updated_at: new Date(),
      },
      // Contratado fields
      {
        id: uuidv4(),
        block_id: block2Id,
        key: 'nome',
        label: 'Nome',
        type: 'text',
        value: 'Dr. Rafael Mendes',
        required: true,
        order: 0,
        created_at: new Date(),
        updated_at: new Date(),
      },
      {
        id: uuidv4(),
        block_id: block2Id,
        key: 'oab',
        label: 'OAB',
        type: 'text',
        value: 'OAB/SP 123.456',
        required: true,
        order: 1,
        created_at: new Date(),
        updated_at: new Date(),
      },
      // Objeto fields
      {
        id: uuidv4(),
        block_id: block3Id,
        key: 'descricao',
        label: 'Descrição do Serviço',
        type: 'textarea',
        value: 'Prestação de serviços jurídicos de consultoria, assessoria e representação judicial em questões tributárias e societárias.',
        required: true,
        order: 0,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface: any) {
    await queryInterface.bulkDelete('contract_fields', {});
    await queryInterface.bulkDelete('contract_blocks', {});
    await queryInterface.bulkDelete('contracts', {});
  },
};
