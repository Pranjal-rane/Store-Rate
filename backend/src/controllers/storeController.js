const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Get all stores with average rating and user's rating
const getStores = async (req, res) => {
  try {
    const {
      search = "",
      sortBy = "name",
      sortOrder = "asc",
    } = req.query;

    const allowedSortFields = ["name", "email", "address"];

    const sortField = allowedSortFields.includes(sortBy)
      ? sortBy
      : "name";

    const order = sortOrder === "desc" ? "desc" : "asc";

    const stores = await prisma.store.findMany({
      where: search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                address: {
                  contains: search,
                  mode: "insensitive",
                },
              },
            ],
          }
        : undefined,

      include: {
        ratings: true,
      },

      orderBy: {
        [sortField]: order,
      },
    });

    const formattedStores = stores.map((store) => {
      const totalRatings = store.ratings.length;

      const averageRating =
        totalRatings > 0
          ? store.ratings.reduce(
              (sum, item) => sum + item.rating,
              0
            ) / totalRatings
          : 0;

      const userRating = store.ratings.find(
        (item) => item.userId === req.user.id
      );

      return {
        id: store.id,
        name: store.name,
        email: store.email,
        address: store.address,
        overallRating: Number(averageRating.toFixed(2)),
        totalRatings,
        userRating: userRating ? userRating.rating : null,
        userRatingId: userRating ? userRating.id : null,
      };
    });

    res.json({
      count: formattedStores.length,
      stores: formattedStores,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to fetch stores",
    });
  }
};

module.exports = {
  getStores,
};