import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { getUnreadCount } from "../services/api";


//Notification Bell
export default function NotificationBell() {
  const [count, setCount] = useState(0);
  const location = useLocation();

  useEffect(() => {
    let active = true;
    const load = () =>
      getUnreadCount()
        .then((data) => active && setCount(data.count))
        .catch(() => {});

    load();
    const timer = setInterval(load, 30000); // refresh every 30 seconds
    window.addEventListener("notifications-changed", load);
    return () => {
      active = false;
      clearInterval(timer);
      window.removeEventListener("notifications-changed", load);
    };
  }, [location.pathname]);

  return (
    <Link to="/notifications" className="btn btn-outline-light btn-sm me-3">
      <i className="bi bi-bell"></i>
      {count > 0 && <span className="badge bg-danger ms-1">{count}</span>}
    </Link>
  );
}