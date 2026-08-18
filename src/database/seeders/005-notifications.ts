import { v4 as uuidv4 } from 'uuid';

export default {
  async up(queryInterface: any) {
    // Get client IDs
    const clients = await queryInterface.sequelize.query(
      'SELECT id, name FROM clients ORDER BY created_at ASC',
      { type: queryInterface.sequelize.QueryTypes.SELECT }
    );

    const valeNorte = clients.find((c: any) => c.name === 'Construtora Vale Norte');
    const villaBela = clients.find((c: any) => c.name === 'Instituto Villa Bela');

    await queryInterface.bulkInsert('notifications', [
      {
        id: uuidv4(),
        recipient_type: 'client',
        recipient_id: valeNorte?.id,
        type: 'contract',
        title: 'Novo contrato disponível',
        message: 'Um novo contrato de honorários advocatícios foi disponibilizado para sua análise e assinatura.',
        read: false,
        link: '/portal/contratos',
        created_at: new Date(Date.now() - 86400000),
        updated_at: new Date(Date.now() - 86400000),
      },
      {
        id: uuidv4(),
        recipient_type: 'client',
        recipient_id: valeNorte?.id,
        type: 'process',
        title: 'Atualização no processo',
        message: 'Seu processo 0021458-77.2026 teve uma nova movimentação.',
        read: false,
        link: '/portal/processos',
        created_at: new Date(Date.now() - 172800000),
        updated_at: new Date(Date.now() - 172800000),
      },
      {
        id: uuidv4(),
        recipient_type: 'client',
        recipient_id: valeNorte?.id,
        type: 'deadline',
        title: 'Prazo próximo',
        message: 'O prazo para envio de documentos complementares vence em 5 dias.',
        read: true,
        created_at: new Date(Date.now() - 259200000),
        updated_at: new Date(Date.now() - 259200000),
      },
      {
        id: uuidv4(),
        recipient_type: 'client',
        recipient_id: valeNorte?.id,
        type: 'info',
        title: 'Bem-vindo ao portal do cliente',
        message: 'Agora você pode acompanhar seus processos, visualizar e assinar contratos pelo portal.',
        read: true,
        created_at: new Date(Date.now() - 604800000),
        updated_at: new Date(Date.now() - 604800000),
      },
      {
        id: uuidv4(),
        recipient_type: 'client',
        recipient_id: villaBela?.id,
        type: 'contract',
        title: 'Contrato aguardando assinatura',
        message: 'Você tem um contrato de honorários aguardando sua assinatura.',
        read: false,
        link: '/portal/contratos',
        created_at: new Date(Date.now() - 86400000),
        updated_at: new Date(Date.now() - 86400000),
      },
    ]);
  },

  async down(queryInterface: any) {
    await queryInterface.bulkDelete('notifications', {});
  },
};
