const express = require("express");

const router = express.Router();

const {
  getDashboard,
  createUser,
  getUsers,
  getUserById,
  getStores,
  createStore,
  getRatings,
  deleteRating,
  deleteUser,
} = require("../controllers/adminController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

router.use(
  protect,
  authorize("ADMIN")
);

router.get(
  "/dashboard",
  getDashboard
);

router.post(
  "/users",
  createUser
);

router.get(
  "/users",
  getUsers
);

router.get(
  "/users/:id",
  getUserById
);

router.delete(
  "/users/:id",
  deleteUser
);

router.get(
  "/stores",
  getStores
);

router.post(
  "/stores",
  createStore
);

router.get(
  "/ratings",
  getRatings
);

router.delete(
  "/ratings/:id",
  deleteRating
);

module.exports = router;