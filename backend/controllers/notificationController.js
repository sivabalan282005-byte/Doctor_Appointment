const { Op } = require("sequelize");
const Notification = require("../models/Notification");

// notifications that belong to this user and have been released
const visible = (userId) => ({ user_id: userId, sent_at: { [Op.ne]: null } });

//Manage User Notifications

exports.listNotifications = async (req, res) => {
  try {
    const limit = Math.min(Number(req.query.limit) || 50, 100);
    const notifications = await Notification.findAll({
      where: visible(req.user.id),
      order: [["sent_at", "DESC"], ["id", "DESC"]],
      limit,
      attributes: ["id", "type", "message", "is_read", "sent_at", "appointment_id"],
    });
    res.json(notifications);
  } catch (err) {
    console.log("LIST NOTIFICATIONS ERROR:", err);
    res.status(500).json({ message: "Could not load notifications" });
  }
};

exports.unreadCount = async (req, res) => {
  try {
    const count = await Notification.count({
      where: { ...visible(req.user.id), is_read: false },
    });
    res.json({ count });
  } catch (err) {
    console.log("UNREAD COUNT ERROR:", err);
    res.status(500).json({ message: "Could not load unread count" });
  }
};

exports.markRead = async (req, res) => {
  try {
    if (!Number.isInteger(Number(req.params.id))) {
      return res.status(400).json({ message: "Invalid notification id" });
    }
    const [updated] = await Notification.update(
      { is_read: true },
      { where: { id: req.params.id, ...visible(req.user.id) } }
    );
    if (!updated) return res.status(404).json({ message: "Notification not found" });
    res.json({ message: "Marked as read" });
  } catch (err) {
    console.log("MARK READ ERROR:", err);
    res.status(500).json({ message: "Could not update notification" });
  }
};

exports.markAllRead = async (req, res) => {
  try {
    const [updated] = await Notification.update(
      { is_read: true },
      { where: { ...visible(req.user.id), is_read: false } }
    );
    res.json({ updated });
  } catch (err) {
    console.log("MARK ALL READ ERROR:", err);
    res.status(500).json({ message: "Could not update notifications" });
  }
};