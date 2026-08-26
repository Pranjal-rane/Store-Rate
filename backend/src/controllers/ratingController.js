const { PrismaClient } = require("@prisma/client");

const prisma = new PrismaClient();

// Submit a rating
const createRating = async (req, res) => {
  try {
    const { storeId, rating } = req.body;

    const numericStoreId = Number(storeId);
    const numericRating = Number(rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const store = await prisma.store.findUnique({
      where: {
        id: numericStoreId,
      },
    });

    if (!store) {
      return res.status(404).json({
        message: "Store not found",
      });
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        userId_storeId: {
          userId: req.user.id,
          storeId: numericStoreId,
        },
      },
    });

    if (existingRating) {
      return res.status(400).json({
        message: "You have already rated this store",
        rating: existingRating,
      });
    }

    const newRating = await prisma.rating.create({
      data: {
        rating: numericRating,
        userId: req.user.id,
        storeId: numericStoreId,
      },
    });

    res.status(201).json({
      message: "Rating submitted successfully",
      rating: newRating,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to submit rating",
    });
  }
};

// Modify a rating
const updateRating = async (req, res) => {
  try {
    const ratingId = Number(req.params.id);
    const numericRating = Number(req.body.rating);

    if (!Number.isInteger(numericRating) || numericRating < 1 || numericRating > 5) {
      return res.status(400).json({
        message: "Rating must be an integer between 1 and 5",
      });
    }

    const existingRating = await prisma.rating.findUnique({
      where: {
        id: ratingId,
      },
    });

    if (!existingRating) {
      return res.status(404).json({
        message: "Rating not found",
      });
    }

    if (existingRating.userId !== req.user.id) {
      return res.status(403).json({
        message: "You can only modify your own rating",
      });
    }

    const updatedRating = await prisma.rating.update({
      where: {
        id: ratingId,
      },
      data: {
        rating: numericRating,
      },
    });

    res.json({
      message: "Rating updated successfully",
      rating: updatedRating,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to update rating",
    });
  }
};

module.exports = {
  createRating,
  updateRating,
};