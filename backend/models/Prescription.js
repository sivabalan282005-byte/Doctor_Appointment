const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const Appointment = require("./Appointment");

const Prescription = sequelize.define("prescriptions", {
    diagnosis: { type: DataTypes.TEXT, allowNull:false},
    medicines: { type: DataTypes.JSONB, allowNull:false}, //list of medicines
    instructions: DataTypes.TEXT,
    follow_up_date: DataTypes.DATEONLY,
});

// one appointment has only one prescription
const appointmentKey = { name: "appointment_id", allowNull: false, unique: true };
Appointment.hasOne(Prescription, { foreignKey: appointmentKey });
Prescription.belongsTo(Appointment, { foreignKey: appointmentKey });

module.exports = Prescription;