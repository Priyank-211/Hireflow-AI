import User from "../models/User.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";

// Regular expression helper for email format validation
const isValidEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(String(email).toLowerCase());
};

// @desc    Register a new user
export const registerUser = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // 1. Mandatory input check
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "Please fill in all fields (name, email, password)",
      });
    }

    // 2. Syntax validation for email
    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
      });
    }

    // 3. Password length constraint
    if (password.length < 6) {
      return res.status(400).json({
        message: "Password must be at least 6 characters long",
      });
    }

    // Role validation
    if (role && !["recruiter", "candidate"].includes(role)) {
      return res.status(400).json({
        message: "Invalid role specified (must be recruiter or candidate)",
      });
    }

    // 4. Duplicate checks
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        message: "User already exists with this email address",
      });
    }

    // 5. Secure password hashing
    const hashedPassword = await bcrypt.hash(password, 10);

    // 6. Database record creation
    const user = await User.create({
      name,
      email,
      password: hashedPassword,
      role: role || "recruiter",
    });

    return res.status(201).json({
      message: "User Registered Successfully",
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    console.error("Registration error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

// @desc    Authenticate user & retrieve token
export const loginUser = async (req, res) => {
  try {
    const { email, password } = req.body;

    // 1. Mandatory input check
    if (!email || !password) {
      return res.status(400).json({
        message: "Please provide both email and password",
      });
    }

    // 2. Syntax validation for email
    if (!isValidEmail(email)) {
      return res.status(400).json({
        message: "Please provide a valid email address",
      });
    }

    // 3. Fetch user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // 4. Verification
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({
        message: "Invalid credentials",
      });
    }

    // 5. Generate secure JWT token
    const token = jwt.sign(
      { id: user._id },
      process.env.JWT_SECRET,
      { expiresIn: "7d" }
    );

    return res.status(200).json({
      message: "Login Successful",
      token,
    });
  } catch (error) {
    console.error("Login error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};

// @desc    Get current user profile
export const getProfile = async (req, res) => {
  try {
    // Select everything except the password hash for safety
    const user = await User.findById(req.user.id).select("-password");
    if (!user) {
      return res.status(404).json({
        message: "User not found",
      });
    }

    return res.status(200).json(user);
  } catch (error) {
    console.error("Profile fetch error:", error);
    return res.status(500).json({
      message: "Server Error",
    });
  }
};
