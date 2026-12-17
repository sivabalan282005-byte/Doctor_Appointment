const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");
const User = require("../models/User");
const Slot = require("../models/Slot");

const money = { type:DataTypes.DECIMAL(10,2), allowNull: false };

const Appointment = sequelize.define("appointments", {
    doctor_fee : {...money},
    commision_fee : {...money},
    total_fee : {...money},
    status: {
        type: DataTypes.ENUM("BOOKED", "COMPLETED", "CANCELLED"),
        defaultValue: "BOOKED"
    },
},
{
    // stops two people booking the same slot
    indexes: [
        {
            name: "uq_active_slot_booking",
            unique: true,
            fields: ["slot_id"],
            where: { status: ["BOOKED", "COMPLETED"]},
        },
    ],
});


// one patient has many appointments
const userKey = { name: "user_id", allowNull:false};
User.hasMany(Appointment, { foreignKey: userKey});
Appointment.belongsTo(User, { foreignKey:userKey});

// one slot can have many appointments (old cancelled ones too)
const slotKey = { name: "slot_id", allowNull:false};
Slot.hasMany(Appointment, { foreignKey: slotKey});
Appointment.belongsTo(Slot, {foreignKey: slotKey});

module.exports = Appointment;
