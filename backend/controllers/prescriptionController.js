const Appointment = require("../models/Appointment");
const Slot = require("../models/Slot");
const Prescription = require("../models/Prescription");
const User = require("../models/User");
const DoctorProfile = require("../models/DoctorProfile");

// returns a cleaned list, or null if anything is wrong
function cleanMedicines(list) {
  if (!Array.isArray(list) || list.length === 0 || list.length > 20) return null;
  const cleaned = [];
  for (const m of list) {
    const days = Number(m?.days);
    if (!m?.name?.trim?.() || !m?.dosage?.trim?.() ||
        !Number.isInteger(days) || days < 1 || days > 365) {
      return null;
    }
    cleaned.push({ name: m.name.trim(), dosage: m.dosage.trim(), days });
  }
  return cleaned;
}

// returns null (empty), the date text (valid), or false (invalid)
function parseFollowUp(value) {
  if (!value) return null;
  const ok = /^\d{4}-\d{2}-\d{2}$/.test(value) && !isNaN(new Date(value));
  return ok ? value : false;
}

exports.createPrescription = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const { diagnosis, medicines, instructions, follow_up_date } = req.body || {};
    const meds = cleanMedicines(medicines);
    const followUp = parseFollowUp(follow_up_date);
    if (!diagnosis?.trim?.() || !meds || followUp === false) {
      return res.status(400).json({
        message: "Diagnosis and at least one medicine (name, dosage, days) required",
      });
    }

    const appt = await Appointment.findByPk(req.params.id);
    const slot = appt && (await Slot.findByPk(appt.slot_id));
    if (!slot || slot.doctor_id !== req.doctor.id) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    if (appt.status === "CANCELLED") {
      return res.status(409).json({ message: "Cannot prescribe for a cancelled appointment" });
    }

    const existing = await Prescription.findOne({ where: { appointment_id: appt.id } });
    if (existing) {
      return res.status(409).json({ message: "Prescription already exists. Use PUT to edit it" });
    }

    const prescription = await Prescription.create({
      appointment_id: appt.id,
      diagnosis: diagnosis.trim(),
      medicines: meds,
      instructions: instructions?.trim?.() || null,
      follow_up_date: followUp,
    });
    res.status(201).json(prescription);
  } catch (err) {
    if (err.name === "SequelizeUniqueConstraintError") {
      return res.status(409).json({ message: "Prescription already exists. Use PUT to edit it" });
    }
    console.log("CREATE PRESCRIPTION ERROR:", err);
    res.status(500).json({ message: "Could not create prescription" });
  }
};



//Update Prescription
// same checks as create, shared so both stay identical
function readPrescriptionBody(body) {
  const { diagnosis, medicines, instructions, follow_up_date } = body || {};
  const meds = cleanMedicines(medicines);
  const followUp = parseFollowUp(follow_up_date);
  if (!diagnosis?.trim?.() || !meds || followUp === false) return null;
  return {
    diagnosis: diagnosis.trim(),
    medicines: meds,
    instructions: instructions?.trim?.() || null,
    follow_up_date: followUp,
  };
}

exports.updatePrescription = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid appointment id" });
    }

    const data = readPrescriptionBody(req.body);
    if (!data) {
      return res.status(400).json({
        message: "Diagnosis and at least one medicine (name, dosage, days) required",
      });
    }

    const appt = await Appointment.findByPk(req.params.id);
    const slot = appt && (await Slot.findByPk(appt.slot_id));
    if (!slot || slot.doctor_id !== req.doctor.id) {
      return res.status(404).json({ message: "Appointment not found" });
    }
    if (appt.status === "CANCELLED") {
      return res.status(409).json({ message: "Cannot edit a prescription of a cancelled appointment" });
    }

    const prescription = await Prescription.findOne({ where: { appointment_id: appt.id } });
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found. Use POST to create it" });
    }

    await prescription.update(data);
    res.json(prescription);
  } catch (err) {
    console.log("UPDATE PRESCRIPTION ERROR:", err);
    res.status(500).json({ message: "Could not update prescription" });
  }
};



//View Prescription
exports.getPrescription = async (req, res) => {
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
      ((role === "user" && appt.user_id === id) ||
        (role === "doctor" && doctor?.user_id === id));

    const prescription =
      allowed && (await Prescription.findOne({ where: { appointment_id: appt.id } }));
    if (!prescription) {
      return res.status(404).json({ message: "Prescription not found" });
    }

    const patient = await User.findByPk(appt.user_id, { attributes: ["name"] });
    const doctorUser = await User.findByPk(doctor.user_id, { attributes: ["name"] });

    res.json({
      ...prescription.toJSON(),
      start_time: slot.start_time,
      patient_name: patient?.name,
      doctor_name: doctorUser?.name,
      specialization: doctor.specialization,
    });
  } catch (err) {
    console.log("GET PRESCRIPTION ERROR:", err);
    res.status(500).json({ message: "Could not load prescription" });
  }
};


//My Prescriptions
exports.myPrescriptions = async (req, res) => {
  try {
    const appts = await Appointment.findAll({
      where: { user_id: req.user.id },
      attributes: ["id", "slot_id"],
    });
    if (!appts.length) return res.json([]);

    const prescriptions = await Prescription.findAll({
      where: { appointment_id: appts.map((a) => a.id) },
      order: [["id", "DESC"]],
    });
    if (!prescriptions.length) return res.json([]);

    const slots = await Slot.findAll({ where: { id: appts.map((a) => a.slot_id) } });
    const doctors = await DoctorProfile.findAll({
      where: { id: slots.map((s) => s.doctor_id) },
    });
    const users = await User.findAll({
      where: { id: doctors.map((d) => d.user_id) },
      attributes: ["id", "name"],
    });

    const apptMap = Object.fromEntries(appts.map((a) => [a.id, a]));
    const slotMap = Object.fromEntries(slots.map((s) => [s.id, s]));
    const doctorMap = Object.fromEntries(doctors.map((d) => [d.id, d]));
    const userMap = Object.fromEntries(users.map((u) => [u.id, u]));

    res.json(
      prescriptions.map((p) => {
        const slot = slotMap[apptMap[p.appointment_id]?.slot_id];
        const doctor = doctorMap[slot?.doctor_id];
        return {
          ...p.toJSON(),
          start_time: slot?.start_time,
          doctor_name: userMap[doctor?.user_id]?.name,
          specialization: doctor?.specialization,
        };
      })
    );
  } catch (err) {
    console.log("MY PRESCRIPTIONS ERROR:", err);
    res.status(500).json({ message: "Could not load prescriptions" });
  }
};