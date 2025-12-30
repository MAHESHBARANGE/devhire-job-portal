// Import User model (MongoDB schema)
const User = require("../models/user.model");

// bcrypt is used to hash and compare passwords securely
const bcrypt = require("bcryptjs");

// jsonwebtoken is used to create authentication tokens
const jwt = require("jsonwebtoken");

/**
 * ======================================
 * Register New User (Recruiter / Job Seeker)
 * ======================================
 */
exports.register = async (req, res) => {
  // 1️⃣ Extract user details from request body
  const { fullName, email, password, role } = req.body;

  // 2️⃣ Hash the password before saving (security)
  // 10 = salt rounds (higher = more secure but slower)
  const hashedPassword = await bcrypt.hash(password, 10);

  // 3️⃣ Save user in database with hashed password
  await User.create({
    fullName,
    email,
    password: hashedPassword,
    role, // 'recruiter' or 'jobseeker'
  });

  // 4️⃣ Send success response
  res.status(201).json({ message: "Registered successfully" });
};

/**
 * ======================================
 * Login User
 * ======================================
 */
exports.login = async (req, res) => {
  // 1️⃣ Extract login credentials
  const { email, password } = req.body;

  // 2️⃣ Find user by email
  const user = await User.findOne({ email });

  // If email does not exist
  if (!user) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  // 3️⃣ Compare entered password with hashed password
  const isMatch = await bcrypt.compare(password, user.password);

  // If password does not match
  if (!isMatch) {
    return res.status(400).json({ message: "Invalid credentials" });
  }

  // 4️⃣ Generate JWT token
  const token = jwt.sign(
    {
      id: user._id,     // User ID
      role: user.role,  // User role (recruiter / jobseeker)
    },
    process.env.JWT_SECRET, // Secret key from .env file
    {
      expiresIn: "1d", // Token expires in 1 day
    }
  );

  // 5️⃣ Send token & role to frontend
  res.json({
    token,
    role: user.role,
  });
};
