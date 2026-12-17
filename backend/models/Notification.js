const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");
const Appointment = require("./Appointment");

const Notification = sequelize.define("notifications", {
  type: { type: DataTypes.STRING, allowNull: false }, // e.g. REMINDER_1H
  message: { type: DataTypes.TEXT, allowNull: false },
  scheduled_at: { type: DataTypes.DATE, allowNull: false }, // when to send
  sent_at: DataTypes.DATE, // empty until sent
  is_read: { type: DataTypes.BOOLEAN, defaultValue: false },
});

// one user has many notifications
const userKey = { name: "user_id", allowNull: false };
User.hasMany(Notification, { foreignKey: userKey });
Notification.belongsTo(User, { foreignKey: userKey });

// one appointment has many notifications
const appointmentKey = { name: "appointment_id" };
Appointment.hasMany(Notification, { foreignKey: appointmentKey });
Notification.belongsTo(Appointment, { foreignKey: appointmentKey });

module.exports = Notification;