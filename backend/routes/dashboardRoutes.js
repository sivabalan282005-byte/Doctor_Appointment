const router = require("express").Router();
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const c = require("../controllers/dashboardController");

router.get("/user", authenticateToken, authorizeRoles("user"), c.userDashboard);
router.get("/doctor", authenticateToken, authorizeRoles("doctor"), c.doctorDashboard);
router.get("/admin", authenticateToken, authorizeRoles("admin"), c.adminDashboard);

module.exports = router;