const path = require("path");
const DoctorProfile = require("../models/DoctorProfile");
const User = require("../models/User");

const folder = path.join(__dirname, "..", "uploads", "certificates");

exports.getCertificate = async (req, res) => {
  try {
    const doctor = await DoctorProfile.findByPk(req.params.id);
    if (!doctor || !doctor.certificate_path) {
      return res.status(404).json({ message: "Certificate not found" });
    }
    if (req.user.role !== "admin" && doctor.user_id !== req.user.id) {
      return res.status(403).json({ message: "Access denied" });
    }
    res.sendFile(doctor.certificate_path, { root: folder }, (err) => {
      if (err && !res.headersSent) res.status(404).json({ message: "File missing" });
    });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not open certificate" });
  }
};



const publicFields = ["id", "specialization", "qualification", "experience", "consultation_fee"];
const doctorName = { model: User, attributes: ["name"], where: { is_active: true } };


//LIST APPROVED DOCTORS
exports.listApproved = async (req, res) => {
  try {
    const doctors = await DoctorProfile.findAll({
      where: { approval_status: "APPROVED" },
      attributes: publicFields,
      include: doctorName,
    });
    res.json(doctors);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not load doctors" });
  }
};


//BASED ON ID APPROVED DOCTORS
exports.getDoctor = async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({
      where: { id: req.params.id, approval_status: "APPROVED" },
      attributes: publicFields,
      include: doctorName,
    });
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });
    res.json(doctor);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not load doctor" });
  }
};


//Viewing Doctor Profile
exports.getMyProfile = async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({
      where: { user_id: req.user.id },
      include: { model: User, attributes: ["name", "email", "phone"] },
    });
    if (!doctor) return res.status(404).json({ message: "Profile not found" });
    res.json(doctor);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not load profile" });
  }
};



//Updating Doctor Profile
exports.updateMyProfile = async (req, res) => {
  try {
    const { specialization, experience, consultation_fee } = req.body || {};
    const doctor = await DoctorProfile.findOne({ where: { user_id: req.user.id } });
    if (!doctor) return res.status(404).json({ message: "Profile not found" });

    if (consultation_fee !== undefined && !(Number(consultation_fee) > 0)) {
      return res.status(400).json({ message: "Fee must be more than 0" });
    }

    await doctor.update({ specialization, experience, consultation_fee });
    res.json(doctor);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not update profile" });
  }
};