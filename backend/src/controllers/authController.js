const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");
const { sendVerificationEmail } = require("../utils/sendEmail");

const signAuthToken = (user) =>
  jwt.sign({ id: user._id.toString(), role: user.role, email: user.email }, process.env.JWT_SECRET, {
    expiresIn: "1d"
  });

const signVerifyToken = (user) =>
  jwt.sign({ id: user._id.toString(), type: "verify-email" }, process.env.JWT_SECRET, {
    expiresIn: "2d"
  });

const register = async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: "name, email and password are required." });
    }

    const normalizedEmail = email.toLowerCase().trim();
    const existing = await User.findOne({ email: normalizedEmail });
    if (existing) {
      return res.status(409).json({ message: "Email already registered." });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password: hashedPassword,
      role: role === "admin" ? "admin" : "user"
    });

    const verifyToken = signVerifyToken(user);
    const verifyBaseUrl = process.env.SERVER_URL || `http://localhost:${process.env.PORT || 5000}`;
    const verifyUrl = `${verifyBaseUrl}/api/verify-email/${verifyToken}`;
    await sendVerificationEmail(user.email, verifyUrl);

    return res.status(201).json({
      message: "Registration successful. Verification email sent.",
      verifyUrl
    });
  } catch (error) {
    return res.status(500).json({ message: "Registration failed.", error: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: "email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() });
    if (!user) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    const isValidPassword = await bcrypt.compare(password, user.password);
    if (!isValidPassword) {
      return res.status(400).json({ message: "Invalid credentials." });
    }

    if (!user.isVerified) {
      return res.status(403).json({ message: "Email not verified yet." });
    }

    const token = signAuthToken(user);
    return res.json({
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    return res.status(500).json({ message: "Login failed.", error: error.message });
  }
};

const verifyEmail = async (req, res) => {
  try {
    const { token } = req.params;
    const payload = jwt.verify(token, process.env.JWT_SECRET);
    if (payload.type !== "verify-email") {
      return res.status(400).json({ message: "Invalid verification token." });
    }

    const user = await User.findById(payload.id);
    if (!user) {
      return res.status(404).json({ message: "User not found." });
    }

    user.isVerified = true;
    await user.save();

    return res.json({ message: "Email verified successfully. You can login now." });
  } catch (error) {
    return res.status(400).json({ message: "Verification failed.", error: error.message });
  }
};

module.exports = { register, login, verifyEmail };
