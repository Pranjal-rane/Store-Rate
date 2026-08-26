const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");

const prisma = new PrismaClient();

// =====================================================
// ADMIN DASHBOARD
// =====================================================

const getDashboard = async (req, res) => {
  try {
    const totalUsers = await prisma.user.count({
      where: {
        role: "USER",
      },
    });

    const totalStores = await prisma.store.count();

    const totalRatings = await prisma.rating.count();

    res.json({
      totalUsers,
      totalStores,
      totalRatings,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// CREATE USER / ADMIN / STORE OWNER
// =====================================================

const createUser = async (req, res) => {
  try {
    const {
      name,
      email,
      password,
      address,
      role,
    } = req.body;

    if (
      !["USER", "ADMIN", "STORE_OWNER"].includes(role)
    ) {
      return res.status(400).json({
        message: "Invalid role",
      });
    }

    const existingUser =
      await prisma.user.findUnique({
        where: {
          email,
        },
      });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    const passwordHash = await bcrypt.hash(
      password,
      10
    );

    const user = await prisma.user.create({
      data: {
        name,
        email,
        passwordHash,
        address,
        role,
      },
    });

    res.status(201).json({
      message: "User created successfully",
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// GET ALL USERS
// =====================================================

const getUsers = async (req, res) => {
  try {
    const {
      search = "",
      role,
      sortBy = "name",
      sortOrder = "asc",
    } = req.query;

    const allowedSortFields = [
      "name",
      "email",
      "address",
      "role",
    ];

    const sortField =
      allowedSortFields.includes(sortBy)
        ? sortBy
        : "name";

    const order =
      sortOrder === "desc" ? "desc" : "asc";

    const where = {
      ...(search
        ? {
            OR: [
              {
                name: {
                  contains: search,
                  mode: "insensitive",
                },
              },
              {
                email: {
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
        : {}),

      ...(role ? { role } : {}),
    };

    const users = await prisma.user.findMany({
      where,

      select: {
        id: true,
        name: true,
        email: true,
        address: true,
        role: true,
        createdAt: true,
      },

      orderBy: {
        [sortField]: order,
      },
    });

    res.json({
      count: users.length,
      users,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// GET USER DETAILS
// =====================================================

const getUserById = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },

      include: {
        ownedStore: {
          include: {
            ratings: true,
          },
        },
      },
    });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const response = {
      id: user.id,
      name: user.name,
      email: user.email,
      address: user.address,
      role: user.role,
    };

    if (
      user.role === "STORE_OWNER" &&
      user.ownedStore
    ) {
      const ratings = user.ownedStore.ratings;

      const averageRating =
        ratings.length > 0
          ? ratings.reduce(
              (sum, item) =>
                sum + item.rating,
              0
            ) / ratings.length
          : 0;

      response.store = {
        id: user.ownedStore.id,
        name: user.ownedStore.name,
        email: user.ownedStore.email,
        address: user.ownedStore.address,
        averageRating: Number(
          averageRating.toFixed(2)
        ),
      };
    }

    res.json(response);
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// GET ALL STORES
// =====================================================

const getStores = async (req, res) => {
  try {
    const {
      search = "",
      sortBy = "name",
      sortOrder = "asc",
    } = req.query;

    const allowedSortFields = [
      "name",
      "email",
      "address",
    ];

    const sortField =
      allowedSortFields.includes(sortBy)
        ? sortBy
        : "name";

    const order =
      sortOrder === "desc" ? "desc" : "asc";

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
                email: {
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

    const formattedStores = stores.map(
      (store) => {
        const totalRatings =
          store.ratings.length;

        const averageRating =
          totalRatings > 0
            ? store.ratings.reduce(
                (sum, item) =>
                  sum + item.rating,
                0
              ) / totalRatings
            : 0;

        return {
          id: store.id,
          name: store.name,
          email: store.email,
          address: store.address,
          rating: Number(
            averageRating.toFixed(2)
          ),
        };
      }
    );

    res.json({
      count: formattedStores.length,
      stores: formattedStores,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// CREATE STORE
// =====================================================

const createStore = async (req, res) => {
  try {
    const {
      name,
      email,
      address,
      ownerId,
    } = req.body;

    const owner =
      await prisma.user.findUnique({
        where: {
          id: Number(ownerId),
        },
      });

    if (!owner) {
      return res.status(404).json({
        message: "Store owner not found",
      });
    }

    if (owner.role !== "STORE_OWNER") {
      return res.status(400).json({
        message:
          "Selected user is not a Store Owner",
      });
    }

    const existingStore =
      await prisma.store.findUnique({
        where: {
          ownerId: Number(ownerId),
        },
      });

    if (existingStore) {
      return res.status(400).json({
        message:
          "This owner already has a store",
      });
    }

    const store = await prisma.store.create({
      data: {
        name,
        email,
        address,
        ownerId: Number(ownerId),
      },
    });

    res.status(201).json({
      message: "Store created successfully",
      store,
    });
  } catch (error) {
    res.status(500).json({
      message: error.message,
    });
  }
};

// =====================================================
// GET ALL RATINGS
// =====================================================

const getRatings = async (req, res) => {
  try {
    const ratings =
      await prisma.rating.findMany({
        include: {
          user: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },

          store: {
            select: {
              id: true,
              name: true,
              email: true,
            },
          },
        },

        orderBy: {
          createdAt: "desc",
        },
      });

    const formattedRatings =
      ratings.map((rating) => ({
        id: rating.id,

        rating: rating.rating,

        user: {
          id: rating.user.id,
          name: rating.user.name,
          email: rating.user.email,
        },

        store: {
          id: rating.store.id,
          name: rating.store.name,
          email: rating.store.email,
        },

        createdAt: rating.createdAt,
        updatedAt: rating.updatedAt,
      }));

    res.json({
      count: formattedRatings.length,
      ratings: formattedRatings,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load ratings",
    });
  }
};

// =====================================================
// DELETE CUSTOMER RATING
// =====================================================

const deleteRating = async (req, res) => {
  try {
    const ratingId = Number(req.params.id);

    if (!Number.isInteger(ratingId)) {
      return res.status(400).json({
        message: "Invalid rating ID",
      });
    }

    const rating =
      await prisma.rating.findUnique({
        where: {
          id: ratingId,
        },
      });

    if (!rating) {
      return res.status(404).json({
        message: "Rating not found",
      });
    }

    await prisma.rating.delete({
      where: {
        id: ratingId,
      },
    });

    res.json({
      message: "Rating deleted successfully",
      deletedRatingId: ratingId,
    });
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to delete rating",
    });
  }
};

// =====================================================
// DELETE CUSTOMER USER
// =====================================================

const deleteUser = async (req, res) => {
  try {
    const userId = Number(req.params.id);

    console.log("DELETE USER REQUEST:", {
      userId,
      params: req.params,
    });

    if (!Number.isInteger(userId)) {
      return res.status(400).json({
        message: "Invalid user ID",
      });
    }

    const user = await prisma.user.findUnique({
      where: {
        id: userId,
      },
    });

    console.log("USER FOUND:", user);

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    // Only normal customers can be deleted.
    // ADMIN and STORE_OWNER accounts are protected.
    if (user.role !== "USER") {
      return res.status(400).json({
        message:
          "Only customer users can be deleted.",
      });
    }

    await prisma.$transaction(
      async (tx) => {
        console.log(
          "DELETING RATINGS FOR USER:",
          userId
        );

        await tx.rating.deleteMany({
          where: {
            userId: userId,
          },
        });

        console.log("RATINGS DELETED");

        await tx.user.delete({
          where: {
            id: userId,
          },
        });
      }
    );

    console.log(
      "USER DELETED:",
      userId
    );

    res.json({
      message: "User deleted successfully",
      deletedUserId: userId,
    });
  } catch (error) {
    console.error("DELETE USER ERROR:");
    console.error(error);

    res.status(500).json({
      message:
        error?.message ||
        "Failed to delete user",
    });
  }
};

// =====================================================
// EXPORTS
// =====================================================

module.exports = {
  getDashboard,
  createUser,
  getUsers,
  getUserById,
  getStores,
  createStore,
  getRatings,
  deleteRating,
  deleteUser,
};