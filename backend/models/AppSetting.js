const { DataTypes } = require("sequelize");
const sequelize = require("../config/db");

const AppSetting = sequelize.define("app_settings", {
  app_name: { type: DataTypes.STRING, allowNull: false },
  logo_path: DataTypes.STRING,
  commission_percentage: { type: DataTypes.DECIMAL(5, 2), defaultValue: 10 },
  restriction_hours: { type: DataTypes.INTEGER, defaultValue: 24 }, // cancel limit
});

module.exports = AppSetting;