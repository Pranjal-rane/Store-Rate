const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

const getDashboard = async (req, res) => {
  try {
    const ownerId = req.user.id;

    // Find the store owned by the logged-in owner
    const store = await prisma.store.findUnique({
      where: {
        ownerId: ownerId,
      },
      include: {
        ratings: {
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
                address: true,
              },
            },
          },
          orderBy: {
            createdAt: "desc",
          },
        },
      },
    });

    if (!store) {
      return res.status(404).json({
        message: "No store found for this owner",
      });
    }

    const totalRatings = store.ratings.length;

    const averageRating =
      totalRatings > 0
        ? store.ratings.reduce(
            (sum, item) => sum + item.rating,
            0
          ) / totalRatings
        : 0;

    const users = store.ratings.map((item) => ({
      userId: item.user.id,
      name: item.user.name,
      email: item.user.email,
      address: item.user.address,
      rating: item.rating,
      submittedAt: item.createdAt,
    }));

    res.json({
      store: {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
      },
      averageRating: Number(averageRating.toFixed(2)),
      totalRatings,
      users,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load owner dashboard",
    });
  }
};

module.exports = {
  getDashboard,
};