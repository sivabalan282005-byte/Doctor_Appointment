const User = require("../models/User");
const DoctorProfile = require("../models/DoctorProfile");
const Appointment = require("../models/Appointment");
const Slot = require("../models/Slot");


//Listing Doctors
exports.listDoctors = async (req, res) => {
  try {
    const doctors = await DoctorProfile.findAll({
      include: { model: User, attributes: ["id", "name", "email", "phone"] },
      order: [["id", "DESC"]],
    });
    res.json(doctors);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not load doctors" });
  }
};


//Admin approves or rejects
exports.updateApproval = async (req, res) => {
  try {
    const { status } = req.body || {};
    if (!["APPROVED", "REJECTED"].includes(status)) {
      return res.status(400).json({ message: "Status must be APPROVED or REJECTED" });
    }

    const doctor = await DoctorProfile.findByPk(req.params.id);
    if (!doctor) return res.status(404).json({ message: "Doctor not found" });

    await doctor.update({ approval_status: status });
    res.json({ id: doctor.id, approval_status: doctor.approval_status });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not update approval" });
  }
};



//Manage Users & Appointments
const ROLES = ["admin", "doctor", "user"];
const STATUSES = ["BOOKED", "COMPLETED", "CANCELLED"];

exports.listUsers = async (req, res) => {
  try {
    const { role } = req.query;
    if (role && !ROLES.includes(role)) {
      return res.status(400).json({ message: "Invalid role" });
    }

    const users = await User.findAll({
      where: role ? { role } : {},
      attributes: ["id", "name", "email", "phone", "role", "is_active", "createdAt"],
      order: [["id", "DESC"]],
      limit: 200,
    });
    res.json(users);
  } catch (err) {
    console.log("LIST USERS ERROR:", err);
    res.status(500).json({ message: "Could not load users" });
  }
};

exports.listAppointments = async (req, res) => {
  try {
    const { status } = req.query;
    if (status && !STATUSES.includes(status)) {
      return res.status(400).json({ message: "Invalid status" });
    }

    const appts = await Appointment.findAll({
      where: status ? { status } : {},
      order: [["id", "DESC"]],
      limit: 200,
    });
    if (!appts.length) return res.json([]);

    const slots = await Slot.findAll({ where: { id: appts.map((a) => a.slot_id) } });
    const doctors = await DoctorProfile.findAll({
      where: { id: slots.map((s) => s.doctor_id) },
    });
    const users = await User.findAll({
      where: { id: [...appts.map((a) => a.user_id), ...doctors.map((d) => d.user_id)] },
      attributes: ["id", "name"],
    });

    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const doctorMap = Object.fromEntries(doctors.map((d) => [d.id, d]));
    const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

    res.json(
      appts.map((a) => {
        const slot = slotMap[a.slot_id];
        const doctor = doctorMap[slot?.doctor_id];
        return {
          ...a.toJSON(),
          start_time: slot?.start_time,
          end_time: slot?.end_time,
          patient_name: userMap[a.user_id]?.name,
          doctor_name: userMap[doctor?.user_id]?.name,
          specialization: doctor?.specialization,
        };
      })
    );
  } catch (err) {
    console.log("LIST APPOINTMENTS ERROR:", err);
    res.status(500).json({ message: "Could not load appointments" });
  }
};