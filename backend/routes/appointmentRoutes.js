const router = require("express").Router();
const { authenticateToken, authorizeRoles, requireApprovedDoctor } = require("../middleware/auth");
const { bookAppointment, myAppointments, getAppointment, cancelAppointment, completeAppointment, getNextSlot,rescheduleAppointment } = require("../controllers/appointmentController");
const { createPrescription, updatePrescription, getPrescription} = require("../controllers/prescriptionController");


router.post("/", authenticateToken, authorizeRoles("user"), bookAppointment);
router.get("/me", authenticateToken, authorizeRoles("user"), myAppointments);
router.get("/:id", authenticateToken, authorizeRoles("user", "doctor", "admin"), getAppointment);
router.patch("/:id/cancel", authenticateToken, authorizeRoles("user"), cancelAppointment);
router.patch("/:id/complete", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, completeAppointment,getPrescription);

router.get("/:id/next-slot", authenticateToken, authorizeRoles("user"), getNextSlot);
router.patch("/:id/reschedule", authenticateToken, authorizeRoles("user"), rescheduleAppointment);

router.post("/:id/prescription", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, createPrescription);


router.put("/:id/prescription", authenticateToken, authorizeRoles("doctor"),
  requireApprovedDoctor, updatePrescription);

router.get("/:id/prescription", authenticateToken, authorizeRoles("user", "doctor"), getPrescription);

module.exports = router;