const express = require("express");

const router = express.Router();

const {
  createRating,
  updateRating,
} = require("../controllers/ratingController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

router.use(protect, authorize("USER"));

router.post("/", createRating);

router.put("/:id", updateRating);

module.exports = router;