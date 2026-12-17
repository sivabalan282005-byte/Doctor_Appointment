const { Op, UniqueConstraintError } = require("sequelize");
const sequelize = require("../config/db");
const Slot = require("../models/Slot");
const DoctorProfile = require("../models/DoctorProfile");
const Appointment = require("../models/Appointment");
const AppSetting = require("../models/AppSetting");
const { calculateFee } = require("../utils/fee");
const User = require("../models/User");
const AppointmentHistory = require("../models/AppointmentHistory");
const notificationService = require("../services/notificationService");

exports.bookAppointment = async (req, res) => {
  try {
    const slotId = Number(req.body?.slot_id);
    if (!Number.isInteger(slotId)) {
      return res.status(400).json({ message: "slot_id is required" });
    }

    const result = await sequelize.transaction(async (transaction) => {
      // 1. Lock the slot row. A second request waits here until we finish.
      const slot = await Slot.findByPk(slotId, { transaction, lock: transaction.LOCK.UPDATE });
      if (!slot || !slot.is_active) return [404, { message: "Slot not found" }];
      if (slot.start_time <= new Date()) return [400, { message: "This slot is in the past" }];

      // 2. Doctor must be approved
      const doctor = await DoctorProfile.findByPk(slot.doctor_id, { transaction });
      if (!doctor || doctor.approval_status !== "APPROVED") {
        return [403, { message: "Doctor is not available for booking" }];
      }

      // 3. No active booking on this slot
      const existing = await Appointment.findOne({
        where: { slot_id: slot.id, status: { [Op.in]: ["BOOKED", "COMPLETED"] } },
        transaction,
      });
      if (existing) return [409, { message: "This slot is already booked" }];

      // 4. Calculate the fee from the current commission setting
      const settings = await AppSetting.findOne({ transaction });
      const fees = calculateFee(
        doctor.consultation_fee,
        settings ? settings.commission_percentage : 10
      );

      // 5. Save the appointment with the fees stored permanently
      const appointment = await Appointment.create(
    {
        user_id: req.user.id,
        slot_id: slot.id,
        status: "BOOKED",
        doctor_fee: fees.doctor_fee,
        commision_fee: fees.commission_amount,
        total_fee: fees.total_fee,
    },
    { transaction }
);

      // 6. Notifications ((inside the same transaction as the booking))
      await notificationService.notifyNow(
        req.user.id, appointment.id, "BOOKED",
        "Your appointment has been booked successfully", transaction
      );
      await notificationService.scheduleReminders(
        req.user.id, appointment.id, slot.start_time, transaction
      );


      return [201, appointment];
    });

    res.status(result[0]).json(result[1]);
  } catch (err) {
    // the unique index is the last line of defence
    if (err instanceof UniqueConstraintError) {
      return res.status(409).json({ message: "This slot is already booked" });
    }
    console.log("BOOK ERROR:", err);
    res.status(500).json({ message: "Could not book appointment" });
  }
};



// Patient: my appointments
exports.myAppointments = async (req, res) => {
  try {
    const appts = await Appointment.findAll({
      where: { user_id: req.user.id },
      order: [["id", "DESC"]],
    });
    if (!appts.length) return res.json([]);

    const slots = await Slot.findAll({ where: { id: appts.map((a) => a.slot_id) } });
    const doctors = await DoctorProfile.findAll({
      where: { id: slots.map((s) => s.doctor_id) },
    });
    const users = await User.findAll({
      where: { id: doctors.map((d) => d.user_id) },
      attributes: ["id", "name"],
    });

    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const doctorMap = Object.fromEntries(doctors.map((d) => [d.id, d]));
    const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

    res.json(
      appts.map((a) => {
        const slot = slotMap[a.slot_id];
        const doctor = slot && doctorMap[slot.doctor_id];
        return {
          ...a.toJSON(),
          start_time: slot?.start_time,
          end_time: slot?.end_time,
          doctor_name: doctor && userMap[doctor.user_id]?.name,
          specialization: doctor?.specialization,
        };
      })
    );
  } catch (err) {
    console.log("MY APPOINTMENTS ERROR:", err);
    res.status(500).json({ message: "Could not load appointments" });
  }
};

// Doctor: appointments booked with me
exports.doctorAppointments = async (req, res) => {
  try {
    const slots = await Slot.findAll({ where: { doctor_id: req.doctor.id } });
    if (!slots.length) return res.json([]);

    const appts = await Appointment.findAll({
      where: { slot_id: slots.map((s) => s.id) },
    });
    if (!appts.length) return res.json([]);

    const patients = await User.findAll({
      where: { id: appts.map((a) => a.user_id) },
      attributes: ["id", "name", "phone"],
    });

    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const patientMap = Object.fromEntries(patients.map((p) => [p.id, p]));

    const result = appts
      .map((a) => ({
        ...a.toJSON(),
        start_time: slotMap[a.slot_id]?.start_time,
        end_time: slotMap[a.slot_id]?.end_time,
        patient_name: patientMap[a.user_id]?.name,
        patient_phone: patientMap[a.user_id]?.phone,
      }))
      .sort((x, y) => new Date(x.start_time) - new Date(y.start_time));

    res.json(result);
  } catch (err) {
    console.log("DOCTOR APPOINTMENTS ERROR:", err);
    res.status(500).json({ message: "Could not load appointments" });
  }
};



//GETAPPOINTMENT INFO
exports.getAppointment = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const appt = await Appointment.findByPk(req.params.id);
    const slot = appt && (await Slot.findByPk(appt.slot_id));
    const doctor = slot && (await DoctorProfile.findByPk(slot.doctor_id));

    const { role, id } = req.user;
    const allowed =
      appt &&
      (role === "admin" ||
        (role === "user" && appt.user_id === id) ||
        (role === "doctor" && doctor?.user_id === id));
    if (!allowed) return res.status(404).json({ message: "Appointment not found" });

    const patient = await User.findByPk(appt.user_id, { attributes: ["name", "phone"] });
    const doctorUser = await User.findByPk(doctor.user_id, { attributes: ["name"] });

    res.json({
      ...appt.toJSON(),
      start_time: slot.start_time,
      end_time: slot.end_time,
      doctor_name: doctorUser?.name,
      specialization: doctor.specialization,
      patient_name: patient?.name,
    });
  } catch (err) {
    console.log("GET APPOINTMENT ERROR:", err);
    res.status(500).json({ message: "Could not load appointment" });
  }
};





async function restrictionHours() {
  const settings = await AppSetting.findOne();
  return settings?.restriction_hours ?? 24;
}

//CANCELLING AT ANY TIME but not outside at restriction period
exports.cancelAppointment = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }
    const hours = await restrictionHours();

    const [status, message] = await sequelize.transaction(async (transaction) => {
      const appt = await Appointment.findOne({
        where: { id: req.params.id, user_id: req.user.id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!appt) return [404, "Appointment not found"];
      if (appt.status !== "BOOKED") {
        return [409, `Appointment is already ${appt.status.toLowerCase()}`];
      }

      const slot = await Slot.findByPk(appt.slot_id, { transaction });
      const msLeft = new Date(slot.start_time) - new Date();
      if (msLeft <= hours * 60 * 60 * 1000) {
        return [403, `Cannot cancel within ${hours} hours of the appointment`];
      }

      await appt.update({ status: "CANCELLED" }, { transaction });
      await AppointmentHistory.create(
        { appointment_id: appt.id, action: "CANCELLED", old_slot_id: slot.id },
        { transaction }
      );

      await notificationService.invalidateReminders(appt.id, transaction);
      return [200, "Appointment cancelled"];
    });

    res.status(status).json({ message });
  } catch (err) {
    console.log("CANCEL ERROR:", err);
    res.status(500).json({ message: "Could not cancel appointment" });
  }
};


//MAKING COMPLETED AFTER FINISHED APPOINTMENT
exports.completeAppointment = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const [status, message] = await sequelize.transaction(async (transaction) => {
      const appt = await Appointment.findByPk(req.params.id, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      const slot = appt && (await Slot.findByPk(appt.slot_id, { transaction }));

      if (!slot || slot.doctor_id !== req.doctor.id) {
        return [404, "Appointment not found"];
      }
      if (appt.status !== "BOOKED") {
        return [409, `Appointment is already ${appt.status.toLowerCase()}`];
      }

      await appt.update({ status: "COMPLETED" }, { transaction });
      await notificationService.invalidateReminders(appt.id, transaction);
      await notificationService.notifyNow(
        appt.user_id, appt.id, "COMPLETTED",
        "Your appointment has been completed. Check My Prescriptions for your prescription.",
        transaction
      )
      return [200, "Appointment completed"];
    });

    res.status(status).json({ message });
  } catch (err) {
    console.log("COMPLETE ERROR:", err);
    res.status(500).json({ message: "Could not complete appointment" });
  }
};



//Finding Next Available Slots
exports.getNextSlot = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const appt = await Appointment.findOne({
      where: { id: req.params.id, user_id: req.user.id },
    });
    if (!appt) return res.status(404).json({ message: "Appointment not found" });
    if (appt.status !== "BOOKED") {
      return res.status(409).json({ message: `Appointment is already ${appt.status.toLowerCase()}` });
    }

    const current = await Slot.findByPk(appt.slot_id);
    const hours = await restrictionHours();
    if (new Date(current.start_time) - new Date() <= hours * 60 * 60 * 1000) {
      return res.status(403).json({ message: `Cannot reschedule within ${hours} hours of the appointment` });
    }

    const candidates = await Slot.findAll({
      where: {
        doctor_id: current.doctor_id,
        is_active: true,
        start_time: { [Op.gt]: current.start_time },
      },
      order: [["start_time", "ASC"]],
      limit: 100,
    });

    const taken = await Appointment.findAll({
      where: { slot_id: candidates.map((s) => s.id), status: ["BOOKED", "COMPLETED"] },
      attributes: ["slot_id"],
    });
    const takenIds = new Set(taken.map((a) => a.slot_id));
    const next = candidates.find((s) => !takenIds.has(s.id));

    if (!next) return res.status(404).json({ message: "No later slot available" });

    res.json({
      current: { start_time: current.start_time, end_time: current.end_time },
      next: { id: next.id, start_time: next.start_time, end_time: next.end_time },
    });
  } catch (err) {
    console.log("NEXT SLOT ERROR:", err);
    res.status(500).json({ message: "Could not find next slot" });
  }
};


//Reschedule Appointment
exports.rescheduleAppointment = async (req, res) => {
  try {
    const newSlotId = Number((req.body || {}).new_slot_id);
    if (!Number.isInteger(Number(req.params.id)) || !Number.isInteger(newSlotId)) {
      return res.status(400).json({ message: "Appointment id and new_slot_id required" });
    }
    const hours = await restrictionHours();

    const [status, message, data] = await sequelize.transaction(async (transaction) => {
      const appt = await Appointment.findOne({
        where: { id: req.params.id, user_id: req.user.id },
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (!appt) return [404, "Appointment not found"];
      if (appt.status !== "BOOKED") {
        return [409, `Appointment is already ${appt.status.toLowerCase()}`];
      }

      const current = await Slot.findByPk(appt.slot_id, { transaction });
      if (new Date(current.start_time) - new Date() <= hours * 60 * 60 * 1000) {
        return [403, `Cannot reschedule within ${hours} hours of the appointment`];
      }

      const target = await Slot.findByPk(newSlotId, {
        transaction,
        lock: transaction.LOCK.UPDATE,
      });
      if (
        !target || !target.is_active || target.id === current.id ||
        target.doctor_id !== current.doctor_id ||
        new Date(target.start_time) <= new Date()
      ) {
        return [409, "Selected slot is not available"];
      }

      const taken = await Appointment.findOne({
        where: { slot_id: target.id, status: ["BOOKED", "COMPLETED"] },
        transaction,
      });
      if (taken) return [409, "Selected slot is already booked"];

      await appt.update({ slot_id: target.id }, { transaction });
      await AppointmentHistory.create(
        { appointment_id: appt.id, action: "RESCHEDULED", old_slot_id: current.id, new_slot_id: target.id },
        { transaction }
      );

      await notificationService.invalidateReminders(appt.id, transaction);
      await notificationService.scheduleReminders(
        appt.user_id, appt.id, target.start_time, transaction
      );
      return [200, "Appointment rescheduled", { start_time: target.start_time, end_time: target.end_time }];
    });

    res.status(status).json({ message, ...(data || {}) });
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Selected slot was just booked by someone else" });
    }
    console.log("RESCHEDULE ERROR:", err);
    res.status(500).json({ message: "Could not reschedule appointment" });
  }
};