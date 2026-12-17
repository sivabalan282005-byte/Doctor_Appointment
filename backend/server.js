const express = require("express");
const cors = require("cors");
const path = require("path");
require("dotenv").config();
const sequelize = require("./config/db");
const startNotificationJob = require("./jobs/notificationJob");
require("./models/User");     //added user in postgresql
require("./models/DoctorProfile");    //added DoctorProfile in postgresql
require("./models/Slot");     //added slot in postgresql
require("./models/Appointment");  //added appointment in postgresql
require("./models/Prescription"); //added user in postgresql
require("./models/Notification"); //added user in postgresql
require("./models/AppSetting");  //added user in postgresql
require("./models/AppointmentHistory"); //added user in postgresql


const app = express();
app.use(cors());
app.use(express.json());
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/admin", require("./routes/adminRoutes"));
app.use("/api/doctors", require("./routes/doctorRoutes"));
app.use("/api/appointments", require("./routes/appointmentRoutes"));
app.use("/api/prescriptions", require("./routes/prescriptionRoutes"));
app.use("/api/notifications", require("./routes/notificationRoutes"));
app.use("/api/settings", require("./routes/settingsRoutes"));
app.use("/uploads/logos", express.static(path.join(__dirname, "uploads", "logos")));
app.use("/api/dashboard", require("./routes/dashboardRoutes"));



sequelize.sync()    //test the connection
  .then(() => {
    console.log("Table connected");
    startNotificationJob();
  })
  .catch((err) => console.log("Database error:", err.message));

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server running on port ${PORT}`));