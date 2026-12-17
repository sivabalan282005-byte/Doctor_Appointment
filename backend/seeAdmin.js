require("dotenv").config();
const bcrypt = require("bcrypt");
const sequelize = require("./config/db");
const User = require("./models/User");

async function seedAdmin() {
  try {
    const email = process.env.ADMIN_EMAIL.toLowerCase();
    const password_hash = await bcrypt.hash(process.env.ADMIN_PASSWORD, 10);

    const [admin, created] = await User.findOrCreate({
      where: { email },
      defaults: { name: "Admin", password_hash, role: "admin" },
    });

    console.log(created ? "Admin created" : "Email already exists");
  } catch (err) {
    console.log("Failed:", err.message);
  } finally {
    await sequelize.close();
  }
}

seedAdmin();