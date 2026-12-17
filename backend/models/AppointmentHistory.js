const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Appointment = require("./Appointment");
const Slot = require("./Slot");

const AppointmentHistory = sequelize.define("appointment_history", {
  action: { type: DataTypes.STRING, allowNull: false }, // RESCHEDULED or CANCELLED
});

// one appointment has many history records
const appointmentKey = { name: "appointment_id", allowNull: false };
Appointment.hasMany(AppointmentHistory, { foreignKey: appointmentKey });
AppointmentHistory.belongsTo(Appointment, { foreignKey: appointmentKey });

// old time and new time
AppointmentHistory.belongsTo(Slot, { as: "oldSlot", foreignKey: "old_slot_id" });
AppointmentHistory.belongsTo(Slot, { as: "newSlot", foreignKey: "new_slot_id" });

module.exports = AppointmentHistory;