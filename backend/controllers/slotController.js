const { Op } = require("sequelize");
const sequelize = require("../config/db");
const Slot = require("../models/Slot");
const DoctorProfile = require("../models/DoctorProfile");
const Appointment = require("../models/Appointment");

exports.createSlots = async (req, res) => {
  try {
    const { date, start_time, end_time, duration } = req.body || {};
    const start = new Date(`${date}T${start_time}:00+05:30`); // India time
    const end = new Date(`${date}T${end_time}:00+05:30`);
    const minutes = Number(duration);

    if (isNaN(start) || isNaN(end) || start <= new Date() || end <= start ||
        !Number.isInteger(minutes) || minutes < 5 || minutes > 120) {
      return res.status(400).json({ message: "Enter a future date, valid times and duration" });
    }

    const step = minutes * 60 * 1000;
    const slots = [];
    for (let t = start.getTime(); t + step <= end.getTime(); t += step) {
      slots.push({ doctor_id: req.doctor.id, start_time: new Date(t), end_time: new Date(t + step) });
    }
    if (!slots.length) {
      return res.status(400).json({ message: "Time range is shorter than duration" });
    }

    const created = await sequelize.transaction(async (transaction) => {
      // lock this doctor so two requests can't create slots together
      await DoctorProfile.findByPk(req.doctor.id, { transaction, lock: transaction.LOCK.UPDATE });
      const clash = await Slot.findOne({
        where: {
          doctor_id: req.doctor.id, is_active: true,
          start_time: { [Op.lt]: end }, end_time: { [Op.gt]: start },
        },
        transaction,
      });
      return clash ? null : Slot.bulkCreate(slots, { transaction });
    });

    if (!created) return res.status(409).json({ message: "Slots overlap with existing ones" });
    res.status(201).json(created);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not create slots" });
  }
};


//VIEWING AND DELETING SLOTS
exports.getMySlots = async (req, res) => {
  try {
    const slots = await Slot.findAll({
      where: { doctor_id: req.doctor.id, is_active: true, start_time: { [Op.gt]: new Date() } },
      order: [["start_time", "ASC"]],
    });
    res.json(slots);
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not load slots" });
  }
};

exports.deleteSlot = async (req, res) => {
  try {
    const result = await sequelize.transaction(async (transaction) => {
      const slot = await Slot.findOne({
        where: { id: req.params.id, doctor_id: req.doctor.id, is_active: true },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!slot) return [404, "Slot not found"];

      const booked = await Appointment.findOne({
        where: { slot_id: slot.id, status: ["BOOKED", "COMPLETED"] },
        transaction,
      });
      if (booked) return [409, "Slot is already booked"];

      await slot.update({ is_active: false }, { transaction });
      return [200, "Slot deleted"];
    });
    res.status(result[0]).json({ message: result[1] });
  } catch (err) {
    console.log(err.message);
    res.status(500).json({ message: "Could not delete slot" });
  }
};


//GET DOCTOR SLOTS
exports.getDoctorSlots = async (req, res) => {
  try {
    const doctor = await DoctorProfile.findByPk(req.params.id);
    if (!doctor || doctor.approval_status !== "APPROVED") {
      return res.status(404).json({ message: "Doctor not available" });
    }

    const slots = await Slot.findAll({
      where: {
        doctor_id: doctor.id,
        is_active: true,
        start_time: { [Op.gt]: new Date() },
        id: {
          [Op.notIn]: sequelize.literal(
            `(SELECT slot_id FROM appointments WHERE status IN ('BOOKED','COMPLETED'))`
          ),
        },
      },
      order: [["start_time", "ASC"]],
    });
    res.json(slots);
  } catch (err) {
    console.log("GET DOCTOR SLOTS ERROR:", err);
    res.status(500).json({ message: "Could not load slots" });
  }
};