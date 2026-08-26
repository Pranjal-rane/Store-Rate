const express = require("express");

const router = express.Router();

const {
  register,
  login,
  updatePassword,
} = require("../controllers/authController");

const {
  protect,
  authorize,
} = require("../middleware/authMiddleware");

// ===============================
// REGISTER
// ===============================
router.post("/register", register);

// ===============================
// LOGIN
// ===============================
router.post("/login", login);

// ===============================
// UPDATE PASSWORD
// ===============================
router.put(
  "/password",
  protect,
  updatePassword
);

// ===============================
// AUTHENTICATED PROFILE
// ===============================
router.get(
  "/profile",
  protect,
  (req, res) => {
    res.json({
      message: "You are authenticated",
      user: req.user,
    });
  }
);

// ===============================
// USER TEST
// ===============================
router.get(
  "/user-test",
  protect,
  authorize("USER"),
  (req, res) => {
    res.json({
      message: "USER access granted",
      user: req.user,
    });
  }
);

// ===============================
// ADMIN TEST
// ===============================
router.get(
  "/admin-test",
  protect,
  authorize("ADMIN"),
  (req, res) => {
    res.json({
      message: "ADMIN access granted",
      user: req.user,
    });
  }
);

module.exports = router;