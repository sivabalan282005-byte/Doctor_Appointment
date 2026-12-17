import { useEffect, useState } from "react";
import {
  getNotifications, markNotificationRead, markAllNotificationsRead,
} from "../services/api";

const titles = {
  BOOKED: "Appointment confirmed",
  COMPLETED: "Appointment completed",
  REMINDER_24H: "Appointment reminder",
  REMINDER_1H: "Appointment reminder",
  REMINDER_15M: "Appointment reminder",
};

function timeAgo(date) {
  const seconds = Math.floor((Date.now() - new Date(date)) / 1000);
  if (seconds < 60) return "Just now";
  const minutes = Math.floor(seconds / 60);
  if (minutes < 60) return `${minutes} minute${minutes === 1 ? "" : "s"} ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hour${hours === 1 ? "" : "s"} ago`;
  const days = Math.floor(hours / 24);
  return days === 1 ? "Yesterday" : `${days} days ago`;
}

const tellBell = () => window.dispatchEvent(new Event("notifications-changed"));


//View Notifications
export default function Notifications() {
  const [items, setItems] = useState([]);
  const [error, setError] = useState("");

  useEffect(() => {
    getNotifications().then(setItems).catch((err) => setError(err.message));
  }, []);

  const unread = items.filter((n) => !n.is_read).length;

  async function openItem(n) {
    if (n.is_read) return;
    try {
      await markNotificationRead(n.id);
      setItems((list) => list.map((x) => (x.id === n.id ? { ...x, is_read: true } : x)));
      tellBell();
    } catch (err) {
      setError(err.message);
    }
  }

  async function readAll() {
    try {
      await markAllNotificationsRead();
      setItems((list) => list.map((x) => ({ ...x, is_read: true })));
      tellBell();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container my-5" style={{ maxWidth: 650 }}>
      <div className="d-flex justify-content-between align-items-center mb-3">
        <div>
          <h3 className="mb-0">Notifications</h3>
          <small className="text-muted">{unread} unread</small>
        </div>
        <button className="btn btn-sm btn-outline-primary"
          disabled={unread === 0} onClick={readAll}>Mark all as read</button>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {items.length === 0 && !error && <p>No notifications yet.</p>}

      <div className="list-group">
        {items.map((n) => (
          <button key={n.id} type="button"
            className={`list-group-item list-group-item-action ${n.is_read ? "" : "border-primary border-start border-4 bg-light"}`}
            onClick={() => openItem(n)}>
            <div className={n.is_read ? "" : "fw-bold"}>{titles[n.type] || "Notification"}</div>
            <div>{n.message}</div>
            <small className="text-muted">{timeAgo(n.sent_at)}</small>
          </button>
        ))}
      </div>
    </div>
  );
}