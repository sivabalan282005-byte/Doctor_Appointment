const router = require("express").Router();
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const { myPrescriptions } = require("../controllers/prescriptionController");

router.get("/me", authenticateToken, authorizeRoles("user"), myPrescriptions);

module.exports = router;