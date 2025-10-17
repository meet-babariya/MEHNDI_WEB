// server/index.js
const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const Booking = require('./models/Booking');

const app = express();
app.use(express.json());
app.use(cors());

// JWT Middleware
function auth(req, res, next) {
  const token = req.headers['authorization'];
  if (!token) return res.status(401).json({ error: 'No token provided' });
  try {
    const decoded = jwt.verify(token.replace('Bearer ', ''), 'secret123');
    req.userId = decoded.id;
    next();
  } catch (err) {
    res.status(401).json({ error: 'Invalid token' });
  }
}

// Connect to MongoDB
mongoose.connect("mongodb://127.0.0.1:27017/mehndiDB")
  .then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.log(err));

// User Schema
const User = mongoose.model("User", new mongoose.Schema({
  name: String,
  email: String,
  password: String
}));

// Register Route
app.post("/register", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: "All fields are required" });
    }
    if (password.length < 6) {
      return res.status(400).json({ error: "Password must be at least 6 characters" });
    }
    const exists = await User.findOne({ email });
    if (exists) {
      return res.status(400).json({ error: "Email already registered" });
    }
    const hashed = await bcrypt.hash(password, 10);
    const user = new User({ name, email, password: hashed });
    await user.save();
    res.json({ message: "User registered!" });
  } catch (err) {
    res.status(500).json({ error: "Registration failed", details: err.message });
  }
});

// Login Route
app.post("/login", async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: "Email and password required" });
    }
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });

    const valid = await bcrypt.compare(password, user.password);
    if (!valid) return res.status(400).json({ error: "Wrong password" });

    const token = jwt.sign({ id: user._id }, "secret123");
    res.json({ message: "Login success", token });
  } catch (err) {
    res.status(500).json({ error: "Login failed", details: err.message });
  }
});


// Booking Routes
// Create booking
app.post('/bookings', auth, async (req, res) => {
  try {
    const { date, designType, notes } = req.body;
    if (!date || !designType) {
      return res.status(400).json({ error: 'Date and design type are required' });
    }
    const booking = new Booking({
      user: req.userId,
      date,
      designType,
      notes
    });
    await booking.save();
    res.json({ message: 'Booking created!', booking });
  } catch (err) {
    res.status(400).json({ error: 'Booking failed', details: err.message });
  }
});


// Admin route: Get all bookings
app.get('/all-bookings', async (req, res) => {
  // Simple admin check: require a special token in Authorization header
  const adminToken = req.headers['authorization'];
  if (adminToken !== 'Bearer adminsecret123') {
    return res.status(403).json({ error: 'Forbidden: Admins only' });
  }
  try {
    const bookings = await Booking.find().populate('user', 'name email');
    res.json(bookings);
  } catch (err) {
    res.status(400).json({ error: 'Could not fetch all bookings', details: err.message });
  }
});

// Get user's bookings
app.get('/bookings', auth, async (req, res) => {
  try {
    const bookings = await Booking.find({ user: req.userId });
    res.json(bookings);
  } catch (err) {
    res.status(400).json({ error: 'Could not fetch bookings', details: err.message });
  }
});

// Start server
app.listen(5000, () => console.log("Server running on port 5000"));
