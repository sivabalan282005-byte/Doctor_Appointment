const { DataTypes } = require("sequelize");
const sequelize = require('../config/db');

const User = sequelize.define("User",{
    name: { type:DataTypes.STRING, allowNull: false},
    email: { type:DataTypes.STRING, allowNull: false, unique: true},
    phone: { type:DataTypes.STRING },
    password_hash : { type:DataTypes.STRING, allowNull: false},
    role: { type: DataTypes.ENUM("admin", "user", "doctor"), defaultValue: "user"},
    is_active: { type: DataTypes.BOOLEAN, defaultValue: true},
});

module.exports = User;