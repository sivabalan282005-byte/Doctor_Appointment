const router = require("express").Router();
const {registerUser, login} = require("../controllers/authController");
const { authenticateToken } = require("../middleware/auth");
const { authorizeRoles} = require("../middleware/auth");
const upload = require("../middleware/upload");
const { registerDoctor } = require("../controllers/authController");


router.post("/register/user", registerUser);
router.post("/login", login);
router.get("/me", authenticateToken, (req,res) => res.json(req.user));
router.get("/admin-test", authenticateToken, authorizeRoles("admin"), (req, res) =>
  res.json({ message: "Welcome admin" }));

//doctor registration
router.post("/register/doctor", (req, res) => {
  upload.single("certificate")(req, res, (err) => {
    if (err) return res.status(400).json({ message: err.message });
    registerDoctor(req, res);
  });
});


module.exports = router;