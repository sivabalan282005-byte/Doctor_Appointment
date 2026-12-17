const { Op } = require("sequelize");
const Appointment = require("../models/Appointment");
const Slot = require("../models/Slot");
const DoctorProfile = require("../models/DoctorProfile");
const User = require("../models/User");

// "2026-12-14" in India time, so "today" matches what the doctor sees
const istDay = (d) =>
  new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Kolkata" });

// ---------- PATIENT ----------
exports.userDashboard = async (req, res) => {
  try {
    const appts = await Appointment.findAll({ where: { user_id: req.user.id } });
    const slots = appts.length
      ? await Slot.findAll({ where: { id: appts.map((a) => a.slot_id) } })
      : [];
    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const now = new Date();

    const upcoming = appts
      .filter((a) => a.status === "BOOKED" && new Date(slotMap[a.slot_id]?.start_time) > now)
      .sort(
        (x, y) =>
          new Date(slotMap[x.slot_id].start_time) - new Date(slotMap[y.slot_id].start_time)
      );

    let next = null;
    if (upcoming.length) {
      const a = upcoming[0];
      const slot = slotMap[a.slot_id];
      const doctor = await DoctorProfile.findByPk(slot.doctor_id);
      const docUser = doctor
        ? await User.findByPk(doctor.user_id, { attributes: ["name"] })
        : null;
      next = {
        id: a.id,
        status: a.status,
        total_fee: a.total_fee,
        start_time: slot.start_time,
        doctor_name: docUser?.name,
        specialization: doctor?.specialization,
      };
    }

    res.json({
      total: appts.length,
      upcoming: upcoming.length,
      completed: appts.filter((a) => a.status === "COMPLETED").length,
      next,
    });
  } catch (err) {
    console.log("USER DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Could not load dashboard" });
  }
};

// ---------- DOCTOR ----------
exports.doctorDashboard = async (req, res) => {
  try {
    const doctor = await DoctorProfile.findOne({ where: { user_id: req.user.id } });
    if (!doctor) return res.status(404).json({ message: "Doctor profile not found" });

    const slots = await Slot.findAll({ where: { doctor_id: doctor.id, is_active: true } });
    const appts = slots.length
      ? await Appointment.findAll({ where: { slot_id: slots.map((s) => s.id) } })
      : [];
    const active = appts.filter((a) => a.status !== "CANCELLED");
    const bookedIds = new Set(active.map((a) => a.slot_id));
    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const now = new Date();
    const today = istDay(now);

    const todays = active
      .filter((a) => istDay(slotMap[a.slot_id].start_time) === today)
      .sort(
        (x, y) =>
          new Date(slotMap[x.slot_id].start_time) - new Date(slotMap[y.slot_id].start_time)
      );

    const patients = todays.length
      ? await User.findAll({
          where: { id: todays.map((a) => a.user_id) },
          attributes: ["id", "name"],
        })
      : [];
    const pMap = Object.fromEntries(patients.map((p) => [p.id, p.name]));

    const completed = active.filter((a) => a.status === "COMPLETED");

    res.json({
      today_count: todays.length,
      available_slots: slots.filter(
        (s) => new Date(s.start_time) > now && !bookedIds.has(s.id)
      ).length,
      completed: completed.length,
      earnings: completed.reduce((sum, a) => sum + Number(a.doctor_fee), 0),
      today: todays.map((a) => ({
        id: a.id,
        status: a.status,
        patient_name: pMap[a.user_id],
        start_time: slotMap[a.slot_id].start_time,
      })),
    });
  } catch (err) {
    console.log("DOCTOR DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Could not load dashboard" });
  }
};

// ---------- ADMIN ----------
exports.adminDashboard = async (req, res) => {
  try {
    const [users, approved, pending, total, completed, commission] = await Promise.all([
      User.count({ where: { role: "user" } }),
      DoctorProfile.count({ where: { approval_status: "APPROVED" } }),
      DoctorProfile.count({ where: { approval_status: "PENDING" } }),
      Appointment.count(),
      Appointment.count({ where: { status: "COMPLETED" } }),
      Appointment.sum("commision_fee", { where: { status: "COMPLETED" } }),
    ]);

    // appointments per weekday (India time), cancelled ones excluded
    const appts = await Appointment.findAll({
      where: { status: { [Op.in]: ["BOOKED", "COMPLETED"] } },
    });
    const slots = appts.length
      ? await Slot.findAll({ where: { id: appts.map((a) => a.slot_id) } })
      : [];

    const days = { Mon: 0, Tue: 0, Wed: 0, Thu: 0, Fri: 0, Sat: 0, Sun: 0 };
    slots.forEach((s) => {
      const d = new Date(s.start_time).toLocaleDateString("en-US", {
        weekday: "short",
        timeZone: "Asia/Kolkata",
      });
      if (d in days) days[d] += 1;
    });

    res.json({
      users,
      approved_doctors: approved,
      pending_approvals: pending,
      appointments: total,
      completed,
      commission: Number(commission || 0),
      weekly: Object.entries(days).map(([day, count]) => ({ day, count })),
    });
  } catch (err) {
    console.log("ADMIN DASHBOARD ERROR:", err);
    res.status(500).json({ message: "Could not load dashboard" });
  }
};