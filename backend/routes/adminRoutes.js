const router = require("express").Router();
const { authenticateToken, authorizeRoles } = require("../middleware/auth");
const { listDoctors, updateApproval,listUsers,listAppointments } = require("../controllers/adminController");
const { getAdminSettings,updateSettings,uploadLogo } = require("../controllers/settingsController");
const logoUpload = require("../middleware/uploadLogo");



router.use(authenticateToken, authorizeRoles("admin"));

router.get("/doctors", listDoctors);
router.patch("/doctors/:id/approval", updateApproval);
router.get("/settings", getAdminSettings);
router.put("/settings", updateSettings);

//Logo Upload Route
router.post("/settings/logo", (req, res) => {
  logoUpload.single("logo")(req, res, (err) => {
    if (err) {
      const message = err.code === "LIMIT_FILE_SIZE" ? "Logo must be 2 MB or smaller" : err.message;
      return res.status(400).json({ message });
    }
    uploadLogo(req, res);
  });
});

router.get("/users", listUsers);
router.get("/appointments", listAppointments);

module.exports = router;