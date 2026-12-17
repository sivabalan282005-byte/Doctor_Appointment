// import { NavLink } from "react-router-dom";
// import { useAuth } from "../context/AuthContext";

// const MENU = {
//   user: [
//     ["/user/dashboard", "bi-speedometer2", "Dashboard"],
//     ["/user/doctors", "bi-person-heart", "Find doctors"],
//     ["/user/appointments", "bi-calendar-check", "My appointments"],
//     ["/user/prescriptions", "bi-file-medical", "Prescriptions"],
//   ],
//   doctor: [
//     ["/doctor/dashboard", "bi-speedometer2", "Dashboard"],
//     ["/doctor/availability", "bi-clock", "Availability"],
//     ["/doctor/appointments", "bi-calendar-check", "Appointments"],
//     ["/doctor/profile", "bi-person", "Profile"],
//   ],
//   admin: [
//     ["/admin/dashboard", "bi-speedometer2", "Dashboard"],
//     ["/admin/doctors", "bi-patch-check", "Doctor approval"],
//     ["/admin/users", "bi-people", "Users"],
//     ["/admin/appointments", "bi-calendar-check", "Appointments"],
//     ["/admin/settings", "bi-gear", "Settings"],
//   ],
// };

// export default function Sidebar({ open, onClose }) {
//   const { user } = useAuth();
//   const links = MENU[user?.role] || [];

//   return (
//     <>
//       <div className={`sidebar-backdrop ${open ? "open" : ""}`} onClick={onClose} />
//       <aside className={`sidebar p-3 ${open ? "open" : ""}`}>
//         <ul className="nav nav-pills flex-column gap-1">
//           {links.map(([to, icon, label]) => (
//             <li className="nav-item" key={to}>
//               <NavLink
//                 to={to}
//                 onClick={onClose}
//                 className={({ isActive }) => `nav-link ${isActive ? "active" : ""}`}
//               >
//                 <i className={`bi ${icon} me-2`} />
//                 {label}
//               </NavLink>
//             </li>
//           ))}
//         </ul>
//       </aside>
//     </>
//   );
// }



// New

import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const MENU = {
  user: [
    ["/user/dashboard", "bi-speedometer2", "Dashboard"],
    ["/user/doctors", "bi-person-heart", "Find doctors"],
    ["/user/appointments", "bi-calendar-check", "My appointments"],
    ["/user/prescriptions", "bi-file-medical", "Prescriptions"],
  ],
  doctor: [
    ["/doctor/dashboard", "bi-speedometer2", "Dashboard"],
    ["/doctor/availability", "bi-clock", "Availability"],
    ["/doctor/appointments", "bi-calendar-check", "Appointments"],
  ],
  admin: [
    ["/admin/dashboard", "bi-speedometer2", "Dashboard"],
    ["/admin/doctors", "bi-patch-check", "Doctor approval"],
    ["/admin/users", "bi-people", "Users"],
    ["/admin/appointments", "bi-calendar-check", "Appointments"],
    ["/admin/settings", "bi-gear", "Settings"],
  ],
};

const ROLE_LABEL = { user: "Patient", doctor: "Doctor", admin: "Admin" };

export default function Sidebar({ open, onClose }) {
  const { user } = useAuth();
  const links = MENU[user?.role] || [];

  return (
    <>
      <div className={`sidebar-backdrop ${open ? "open" : ""}`} onClick={onClose} />

      <aside className={`app-sidebar ${open ? "open" : ""}`}>
        <div className="sidebar-label">Menu</div>

        <nav>
          {links.map(([to, icon, label]) => (
            <NavLink
              key={to}
              to={to}
              onClick={onClose}
              className={({ isActive }) => `side-link ${isActive ? "active" : ""}`}
            >
              <i className={`bi ${icon}`} />
              {label}
            </NavLink>
          ))}
        </nav>

        <div className="sidebar-user">
          <span className="avatar">{(user?.name || "?").charAt(0).toUpperCase()}</span>
          <div className="lh-sm" style={{ minWidth: 0 }}>
            <div className="fw-semibold small text-truncate">{user?.name}</div>
            <div className="text-muted" style={{ fontSize: ".75rem" }}>
              {ROLE_LABEL[user?.role]}
            </div>
          </div>
        </div>
      </aside>
    </>
  );
}