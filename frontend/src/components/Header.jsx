// import { useEffect, useState } from "react";
// import { Link, useNavigate } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// const BASE_URL = "http://localhost:5000/api";

// export default function Header({ onMenu }) {
//   const { user, logout } = useAuth();
//   const navigate = useNavigate();
//   const [unread, setUnread] = useState(0);

//   useEffect(() => {
//     // The notifications API is built in Module 9. Until then this fails silently.
//     const token = localStorage.getItem("token");
//     fetch(`${BASE_URL}/notifications/unread-count`, {
//       headers: { Authorization: `Bearer ${token}` },
//     })
//       .then((res) => (res.ok ? res.json() : null))
//       .then((d) => d && setUnread(d.count ?? d.unread ?? d.unreadCount ?? 0))
//       .catch(() => {});
//   }, []);

//   const handleLogout = () => {
//     logout();
//     navigate("/login");
//   };

//   return (
//     <header className="bg-white border-bottom px-3 py-2 d-flex align-items-center">
//       <button className="btn btn-outline-secondary d-md-none me-2" onClick={onMenu}>
//         <i className="bi bi-list" />
//       </button>

//       <span className="fw-semibold text-primary">
//         <i className="bi bi-heart-pulse me-2" />
//         CareConnect
//       </span>

//       <div className="ms-auto d-flex align-items-center gap-3">
//         <Link to="/notifications" className="position-relative text-dark">
//           <i className="bi bi-bell fs-5" />
//           {unread > 0 && (
//             <span className="position-absolute top-0 start-100 translate-middle badge rounded-pill bg-danger">
//               {unread}
//             </span>
//           )}
//         </Link>

//         <span className="d-none d-sm-inline text-muted">
//           <i className="bi bi-person-circle me-1" />
//           {user?.name}
//         </span>

//         <button className="btn btn-sm btn-outline-danger" onClick={handleLogout}>
//           <i className="bi bi-box-arrow-right" /> Logout
//         </button>
//       </div>
//     </header>
//   );
// }


// New

import { useEffect, useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const BASE_URL = "http://localhost:5000/api";
const ROLE_LABEL = { user: "Patient", doctor: "Doctor", admin: "Admin" };

export default function Header({ onMenu }) {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unread, setUnread] = useState(0);
  const [menuOpen, setMenuOpen] = useState(false);
  const menuRef = useRef(null);

  // unread count: loads now, then refreshes every 30 seconds
  useEffect(() => {
    const load = () => {
      fetch(`${BASE_URL}/notifications/unread-count`, {
        headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
      })
        .then((res) => (res.ok ? res.json() : null))
        .then((d) => d && setUnread(d.count ?? d.unread ?? d.unreadCount ?? 0))
        .catch(() => {});
    };
    load();
    const timer = setInterval(load, 30000);
    return () => clearInterval(timer);
  }, []);

  // close the profile menu when clicking anywhere else
  useEffect(() => {
    const close = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) setMenuOpen(false);
    };
    document.addEventListener("mousedown", close);
    return () => document.removeEventListener("mousedown", close);
  }, []);

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  const initial = (user?.name || "?").charAt(0).toUpperCase();

  return (
    <header className="app-header">
      <button className="icon-btn d-lg-none me-2" onClick={onMenu} aria-label="Open menu">
        <i className="bi bi-list" />
      </button>

      <Link to={`/${user?.role}/dashboard`} className="brand">
        <span className="brand-logo"><i className="bi bi-heart-pulse" /></span>
        <span className="brand-name">CareConnect</span>
      </Link>

      <div className="ms-auto d-flex align-items-center gap-2" ref={menuRef}>
        <Link to="/notifications" className="icon-btn" aria-label="Notifications">
          <i className="bi bi-bell" />
          {unread > 0 && <span className="icon-badge">{unread > 99 ? "99+" : unread}</span>}
        </Link>

        <button className="profile-btn" onClick={() => setMenuOpen((o) => !o)}>
          <span className="avatar">{initial}</span>
          <span className="d-none d-md-block text-start lh-sm">
            <span className="d-block fw-semibold small">{user?.name}</span>
            <span className="d-block text-muted" style={{ fontSize: ".75rem" }}>
              {ROLE_LABEL[user?.role]}
            </span>
          </span>
          <i className="bi bi-chevron-down small text-muted" />
        </button>

        {menuOpen && (
          <div className="profile-menu">
            <div className="px-2 py-2 border-bottom mb-1">
              <div className="fw-semibold">{user?.name}</div>
              <div className="text-muted small">{user?.email || ROLE_LABEL[user?.role]}</div>
            </div>
            <Link
              to="/notifications"
              className="dropdown-item rounded-2 py-2"
              onClick={() => setMenuOpen(false)}
            >
              <i className="bi bi-bell me-2" />Notifications
            </Link>
            <button className="dropdown-item rounded-2 py-2 text-danger" onClick={handleLogout}>
              <i className="bi bi-box-arrow-right me-2" />Logout
            </button>
          </div>
        )}
      </div>
    </header>
  );
}


