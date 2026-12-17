const router = require("express").Router();
const { authenticateToken, authorizeRoles, requireApprovedDoctor } = require("../middleware/auth");
const { getCertificate, listApproved, getDoctor, getMyProfile, updateMyProfile } = require("../controllers/doctorController");
const { createSlots, getDoctorSlots } = require("../controllers/slotController");
const { getMySlots, deleteSlot } = require("../controllers/slotController");
const { doctorAppointments } = require("../controllers/appointmentController");

router.get("/:id/certificate", authenticateToken,
  authorizeRoles("admin", "doctor"), getCertificate);

router.get("/", authenticateToken, authorizeRoles("user"), listApproved);
router.get("/:id", authenticateToken, authorizeRoles("user"), getDoctor);

router.get("/me", authenticateToken, authorizeRoles("doctor"), getMyProfile);
router.put("/me", authenticateToken, authorizeRoles("doctor"), updateMyProfile);

router.post("/me/slots", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, createSlots);

router.get("/me/slots", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, getMySlots);
router.delete("/me/slots/:id", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, deleteSlot);

router.get("/:id/slots", authenticateToken, authorizeRoles("user"), getDoctorSlots);

router.get("/me/appointments", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, doctorAppointments);


module.exports = router;