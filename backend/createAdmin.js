const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

async function createAdmin() {
  try {
    const passwordHash = await bcrypt.hash("Admin@123", 10);

    const admin = await prisma.user.create({
      data: {
        name: "System Administrator",
        email: "admin@storerating.com",
        passwordHash,
        address: "Admin Office",
        role: "ADMIN",
      },
    });

    console.log("Admin created successfully:");
    console.log({
      id: admin.id,
      name: admin.name,
      email: admin.email,
      role: admin.role,
    });
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

createAdmin();