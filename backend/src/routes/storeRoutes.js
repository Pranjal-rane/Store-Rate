const express = require("express");

const router = express.Router();

const { getStores } = require("../controllers/storeController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

router.get(
  "/",
  protect,
  authorize("USER"),
  getStores
);

module.exports = router;