const DoctorProfile = require("../models/DoctorProfile");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

exports.authenticateToken = async (req, res, next) => {
  try {
    const token = (req.headers.authorization || "").split(" ")[1];
    if (!token) return res.status(401).json({ message: "Please log in" });

    const data = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findByPk(data.id);
    if (!user || !user.is_active) {
      return res.status(401).json({ message: "Account not available" });
    }

    req.user = { id: user.id, name: user.name, email: user.email, role: user.role };
    next();
  } catch (err) {
    res.status(401).json({ message: "Invalid or expired token" });
  }
};


//AUTHORIZED ROLES

exports.authorizeRoles = (...roles) => (req, res, next) => {
  if (!roles.includes(req.user.role)) {
    return res.status(403).json({ message: "Access denied" });
  }
  next();
};

exports.requireApprovedDoctor = async (req, res, next) => {
  try {
    const profile = await DoctorProfile.findOne({ where: { user_id: req.user.id } });
    if (!profile || profile.approval_status !== "APPROVED") {
      return res.status(403).json({ message: "Doctor approval pending or rejected" });
    }
    req.doctor = profile;
    next();
  } catch (err) {
    res.status(500).json({ message: "Could not check approval" });
  }
};