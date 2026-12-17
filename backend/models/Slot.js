const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const DoctorProfile = require("../models/DoctorProfile");

const Slot = sequelize.define("availability_slots", {
    start_time : { type: DataTypes.DATE, allowNull: false},
    end_time : { type: DataTypes.DATE, allowNull:false},
    is_active : { type:DataTypes.BOOLEAN, defaultValue: true},
});


// one doctor has many slots
const doctorKey = { name: "doctor_id", allowNull: false };
DoctorProfile.hasMany(Slot, { foreignKey: doctorKey });
Slot.belongsTo(DoctorProfile, { foreignKey: doctorKey });

module.exports = Slot;