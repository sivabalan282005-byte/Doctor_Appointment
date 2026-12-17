const router = require("express").Router();
const { authenticateToken } = require("../middleware/auth");
const {
  listNotifications, unreadCount, markRead, markAllRead,
} = require("../controllers/notificationController");

router.use(authenticateToken);

router.get("/", listNotifications);
router.get("/unread-count", unreadCount);
router.patch("/read-all", markAllRead);
router.patch("/:id/read", markRead);

module.exports = router;