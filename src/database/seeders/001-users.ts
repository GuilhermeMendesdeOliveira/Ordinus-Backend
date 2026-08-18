import { v4 as uuidv4 } from 'uuid';
import bcrypt from 'bcryptjs';

export default {
  async up(queryInterface: any) {
    const salt = await bcrypt.genSalt(12);
    const passwordHash = await bcrypt.hash('@J07202531g', salt);

    await queryInterface.bulkInsert('users', [
      {
        id: uuidv4(),
        name: 'Jeniffer Lemes',
        email: 'jenifferlemesadvocacia@gmail.com',
        password_hash: passwordHash,
        role: 'admin',
        is_active: true,
        created_at: new Date(),
        updated_at: new Date(),
      },
    ]);
  },

  async down(queryInterface: any) {
    await queryInterface.bulkDelete('users', {});
  },
};
