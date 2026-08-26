const { PrismaClient } = require("@prisma/client");
const bcrypt = require("bcrypt");
const generateToken = require("../utils/generateToken");

const prisma = new PrismaClient();

// ===============================
// REGISTER NORMAL USER
// ===============================

const register = async (req, res) => {
  try {
    const {
      name,
      email,
      address,
      password,
    } = req.body;

    // Required fields
    if (!name || !email || !address || !password) {
      return res.status(400).json({
        message: "All fields are required",
      });
    }

    // Name validation: 20 to 60 characters
    const trimmedName = name.trim();

    if (trimmedName.length < 20 || trimmedName.length > 60) {
      return res.status(400).json({
        message: "Name must be between 20 and 60 characters",
      });
    }

    // Address validation
    const trimmedAddress = address.trim();

    if (trimmedAddress.length > 400) {
      return res.status(400).json({
        message: "Address must not exceed 400 characters",
      });
    }

    // Password validation
    // 8-16 characters
    // At least one uppercase letter
    // At least one special character
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(password)) {
      return res.status(400).json({
        message:
          "Password must be 8-16 characters and include at least one uppercase letter and one special character",
      });
    }

    // Email validation
    const emailRegex =
      /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    const trimmedEmail = email.trim();

    if (!emailRegex.test(trimmedEmail)) {
      return res.status(400).json({
        message: "Invalid email address",
      });
    }

    // Check existing email
    const existingUser =
      await prisma.user.findUnique({
        where: {
          email: trimmedEmail,
        },
      });

    if (existingUser) {
      return res.status(400).json({
        message: "Email already exists",
      });
    }

    // Hash password
    const hashedPassword =
      await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        name: trimmedName,
        email: trimmedEmail,
        address: trimmedAddress,
        passwordHash: hashedPassword,
        role: "USER",
      },
    });

    return res.status(201).json({
      message: "Registration successful",
      token: generateToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);

    return res.status(500).json({
      message: "Registration failed",
    });
  }
};

// ===============================
// LOGIN
// ===============================

const login = async (req, res) => {
  try {
    const {
      email,
      password,
    } = req.body;

    if (!email || !password) {
      return res.status(400).json({
        message: "Email and password are required",
      });
    }

    const user =
      await prisma.user.findUnique({
        where: {
          email: email.trim(),
        },
      });

    if (!user) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    const validPassword =
      await bcrypt.compare(
        password,
        user.passwordHash
      );

    if (!validPassword) {
      return res.status(401).json({
        message: "Invalid email or password",
      });
    }

    return res.json({
      message: "Login successful",
      token: generateToken(user),
      user: {
        id: user.id,
        name: user.name,
        email: user.email,
        address: user.address,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Login error:", error);

    return res.status(500).json({
      message: "Login failed",
    });
  }
};

// ===============================
// UPDATE PASSWORD
// ===============================

const updatePassword = async (req, res) => {
  try {
    const {
      currentPassword,
      newPassword,
    } = req.body;

    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        message:
          "Current password and new password are required",
      });
    }

    // Password validation
    // 8-16 characters
    // At least one uppercase letter
    // At least one special character
    const passwordRegex =
      /^(?=.*[A-Z])(?=.*[^A-Za-z0-9]).{8,16}$/;

    if (!passwordRegex.test(newPassword)) {
      return res.status(400).json({
        message:
          "Password must be 8-16 characters and include at least one uppercase letter and one special character",
      });
    }

    const user =
      await prisma.user.findUnique({
        where: {
          id: req.user.id,
        },
      });

    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    const isCurrentPasswordValid =
      await bcrypt.compare(
        currentPassword,
        user.passwordHash
      );

    if (!isCurrentPasswordValid) {
      return res.status(400).json({
        message: "Current password is incorrect",
      });
    }

    const newPasswordHash =
      await bcrypt.hash(
        newPassword,
        10
      );

    await prisma.user.update({
      where: {
        id: user.id,
      },
      data: {
        passwordHash: newPasswordHash,
      },
    });

    return res.json({
      message: "Password updated successfully",
    });
  } catch (error) {
    console.error("Update password error:", error);

    return res.status(500).json({
      message: "Failed to update password",
    });
  }
};

// ===============================
// EXPORTS
// ===============================

module.exports = {
  register,
  login,
  updatePassword,
};