const { Op } = require("sequelize");
const Notification = require("../models/Notification");

const MINUTE = 60 * 1000;
const REMINDERS = [
  { type: "REMINDER_24H", before: 24 * 60 * MINUTE, text: "Your appointment is in 24 hours." },
  { type: "REMINDER_1H", before: 60 * MINUTE, text: "Your appointment is in 1 hour." },
  { type: "REMINDER_15M", before: 15 * MINUTE, text: "Your appointment is in 15 minutes." },
];


//Manage Notifications
// a message the patient sees straight away
exports.notifyNow = (userId, appointmentId, type, message, transaction) => {
  const now = new Date();
  return Notification.create(
    { user_id: userId, appointment_id: appointmentId, type, message, scheduled_at: now, sent_at: now },
    { transaction }
  );
};

// saves the 3 reminders for later, skipping any time that has already passed
exports.scheduleReminders = async (userId, appointmentId, startTime, transaction) => {
  const rows = REMINDERS
    .map((r) => ({ ...r, at: new Date(new Date(startTime).getTime() - r.before) }))
    .filter((r) => r.at.getTime() > Date.now())
    .map((r) => ({
      user_id: userId,
      appointment_id: appointmentId,
      type: r.type,
      message: r.text,
      scheduled_at: r.at,
    }));
  if (rows.length) await Notification.bulkCreate(rows, { transaction });
};

// deletes reminders that haven't been sent yet (used on cancel and reschedule)
exports.invalidateReminders = (appointmentId, transaction) =>
  Notification.destroy({
    where: {
      appointment_id: appointmentId,
      type: REMINDERS.map((r) => r.type),
      sent_at: null,
    },
    transaction,
  });

// releases every notification that is due
exports.processPending = async () => {
  const now = new Date();
  const [count] = await Notification.update(
    { sent_at: now },
    { where: { sent_at: null, scheduled_at: { [Op.lte]: now } } }
  );
  return count;
};