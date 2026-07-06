import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    const email = 'admin@daw.com';
    const password = 'Admin123456';
    const hashedPassword = await bcrypt.hash(password, 12);

    // Verificar se o admin já existe
    const existingAdmin = await prisma.user.findUnique({
      where: { email }
    });

    if (existingAdmin) {
      console.log('✅ Admin já existe!');
      console.log(`📧 Email: ${email}`);
      console.log(`🔑 Senha: ${password}`);
      console.log(`👤 Role: ${existingAdmin.role}`);
      console.log(`🆔 ID: ${existingAdmin.id}`);
      return;
    }

    // Criar admin
    const admin = await prisma.user.create({
      data: {
        email,
        name: 'Administrador',
        password: hashedPassword,
        role: 'ADMIN',
        provider: 'LOCAL',
        isActive: true,
      },
    });

    console.log('✅ Admin criado com sucesso!');
    console.log(`📧 Email: ${email}`);
    console.log(`🔑 Senha: ${password}`);
    console.log(`👤 Role: ${admin.role}`);
    console.log(`🆔 ID: ${admin.id}`);
  } catch (error) {
    console.error('❌ Erro ao criar admin:', error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();
