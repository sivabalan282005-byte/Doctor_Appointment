import { useEffect, useState } from "react";
import { Link, useNavigate, useLocation } from "react-router-dom";
import NotificationBell from "./NotificationBell";
import { getPublicSettings, SERVER_URL } from "../services/api";
import "./topbar.css";

const roleLabels = { user: "Patient", doctor: "Doctor", admin: "Admin" };

export default function TopBar() {
  useLocation(); // re-reads the login details whenever the page changes
  const navigate = useNavigate();
  const [brand, setBrand] = useState({ app_name: "CareConnect", logo_url: null });

  useEffect(() => {
    const load = () =>
      getPublicSettings()
        .then((s) => {
          setBrand(s);
          document.title = s.app_name;
        })
        .catch(() => {});

    load();
    window.addEventListener("settings-changed", load);
    return () => window.removeEventListener("settings-changed", load);
  }, []);

  const token = localStorage.getItem("token");
  const user = JSON.parse(localStorage.getItem("user") || "null");
  const loggedIn = token && user;

  function logout() {
    localStorage.clear();
    navigate("/login");
  }

  return (
    <nav className="navbar navbar-dark topbar sticky-top px-3 py-2">
      <Link className="navbar-brand d-flex align-items-center m-0" to="/">
        <span className="topbar-logo me-2">
          {brand.logo_url ? (
            <img src={`${SERVER_URL}${brand.logo_url}`} alt="" />
          ) : (
            <i className="bi bi-heart-pulse-fill"></i>
          )}
        </span>
        <span className="d-flex flex-column lh-1">
          <span className="fw-bold">{brand.app_name}</span>
          <span className="topbar-tagline">Trusted care, booked online</span>
        </span>
      </Link>

      {loggedIn && (
        <div className="d-flex align-items-center flex-wrap gap-2">
          {user.role === "admin" && (
            <div className="d-flex flex-wrap me-2">
              <Link className="topbar-link" to="/admin/doctors">Doctors</Link>
              <Link className="topbar-link" to="/admin/users">Users</Link>
              <Link className="topbar-link" to="/admin/appointments">Appointments</Link>
              <Link className="topbar-link" to="/admin/settings">Settings</Link>
            </div>
          )}

          {user.role === "user" && <NotificationBell />}

          <span className="topbar-avatar">{user.name?.[0]?.toUpperCase()}</span>
          <span className="d-flex flex-column lh-1 text-white me-2">
            <span>{user.name}</span>
            <small className="topbar-tagline">{roleLabels[user.role]}</small>
          </span>
          <button className="btn btn-light btn-sm" onClick={logout}>
            <i className="bi bi-box-arrow-right me-1"></i>Logout
          </button>
        </div>
      )}
    </nav>
  );
}