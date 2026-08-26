require("dotenv").config();

const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

async function checkRatings() {
  try {
    const ratings = await prisma.rating.findMany({
      orderBy: {
        id: "asc",
      },
    });

    console.table(ratings);
  } catch (error) {
    console.error(error);
  } finally {
    await prisma.$disconnect();
  }
}

checkRatings();