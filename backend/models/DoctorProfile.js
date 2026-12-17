const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("./User");

const DoctorProfile = sequelize.define("doctor_profiles", {
  specialization: { type: DataTypes.STRING, allowNull: false },
  qualification: { type: DataTypes.STRING, allowNull: false },
  experience: DataTypes.INTEGER,
  consultation_fee: { type: DataTypes.DECIMAL(10, 2), allowNull: false },
  certificate_path: DataTypes.STRING,
  approval_status: {
    type: DataTypes.ENUM("PENDING", "APPROVED", "REJECTED"),
    defaultValue: "PENDING",
  },
});


// each doctor profile belongs to one user
const userKey = { name: "user_id", allowNull: false, unique: true };
User.hasOne(DoctorProfile, { foreignKey: userKey });
DoctorProfile.belongsTo(User, { foreignKey: userKey });

module.exports = DoctorProfile;