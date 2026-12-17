const fs = require("fs/promises");
const sequelize = require("../config/db");
const DoctorProfile = require("../models/DoctorProfile");
const jwt = require("jsonwebtoken");
const bcrypt = require("bcrypt");
const User = require("../models/User");


exports.registerUser = async (req, res) => {
  try {
    console.log("BODY:", req.body);
    const { name, email, phone, password } = req.body || {};

    if (!name || !email || !password || password.length < 8) {
      return res.status(400).json({ message: "Name, email and 8+ character password required" });
    }

    const cleanEmail = email.trim().toLowerCase();
    const existing = await User.findOne({ where: { email: cleanEmail } });
    if (existing) {
      return res.status(409).json({ message: "Email already registered" });
    }

    const password_hash = await bcrypt.hash(password, 10);
    const user = await User.create({
      name, email: cleanEmail, phone, password_hash, role: "user",
    });

    res.status(201).json({ id: user.id, name: user.name, role: user.role });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Registration failed" });
  }
};


///LOGIN

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body || {};
    if (!email || !password) {
      return res.status(400).json({ message: "Email and password required" });
    }

    const user = await User.findOne({ where: { email: email.trim().toLowerCase() } });
    const match = user && (await bcrypt.compare(password, user.password_hash));
    if (!match || !user.is_active) {
      return res.status(401).json({ message: "Invalid email or password" });
    }

    const token = jwt.sign(
      { id: user.id, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: "1d" }
    );

    // NEW: if this is a doctor, get their approval status
    const profile = user.role === "doctor"
      ? await DoctorProfile.findOne({ where: { user_id: user.id } })
      : null;

    res.json({
      token,
      user: { id: user.id, name: user.name, role: user.role,
        approval_status: profile?.approval_status },
    });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Login failed" });
  }
};


/////DOCTOR REGISTARTION

exports.registerDoctor = async (req, res) => {
  const fail = async (status, message) => {
    if (req.file) await fs.unlink(req.file.path).catch(() => {});
    res.status(status).json({ message });
  };
  try {
    const { name, email, phone, password, specialization,
      qualification, experience, consultation_fee } = req.body || {};

    if (!name || !email || !password || password.length < 8 || !specialization ||
        !qualification || !(Number(consultation_fee) > 0) || !req.file) {
      return fail(400, "Fill all fields, 8+ character password and certificate");
    }
    const cleanEmail = email.trim().toLowerCase();
    if (await User.findOne({ where: { email: cleanEmail } })) {
      return fail(409, "Email already registered");
    }
    const password_hash = await bcrypt.hash(password, 10);

    await sequelize.transaction(async (transaction) => {
      const user = await User.create(
        { name, email: cleanEmail, phone, password_hash, role: "doctor" },
        { transaction }
      );
      await DoctorProfile.create(
        { user_id: user.id, specialization, qualification, consultation_fee,
          experience: experience || null, certificate_path: req.file.filename },
        { transaction }
      );
    });
    res.status(201).json({ message: "Registered. Waiting for admin approval" });
  } catch (err) {
    console.log(err.message);
    await fail(500, "Registration failed");
  }
};