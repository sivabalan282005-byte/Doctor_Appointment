import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { getDoctorAppointments, completeAppointment } from "../../services/api";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";

const TZ = "Asia/Kolkata";
const TABS = ["Today", "Upcoming", "To complete", "Completed", "Cancelled", "All"];
const EMPTY = {
  Today: "No appointments today.",
  Upcoming: "No upcoming appointments yet. Publish more slots so patients can book.",
  "To complete": "Nothing to update. All finished visits are marked completed.",
  Completed: "No completed appointments yet.",
  Cancelled: "No cancelled appointments.",
  All: "No appointments yet.",
};

const dayKey = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: TZ }); // 2026-12-14
const timeText = (d) =>
  new Date(d).toLocaleTimeString("en-IN", { timeZone: TZ, hour: "2-digit", minute: "2-digit" });

function dayTitle(key) {
  if (key === dayKey(new Date())) return "Today";
  if (key === dayKey(Date.now() + 24 * 60 * 60 * 1000)) return "Tomorrow";
  return new Date(`${key}T12:00:00+05:30`).toLocaleDateString("en-IN", {
    timeZone: TZ, weekday: "long", day: "numeric", month: "short", year: "numeric",
  });
}

function inTab(a, tab, today) {
  const day = dayKey(a.start_time);
  if (tab === "Today") return day === today && a.status !== "CANCELLED";
  if (tab === "Upcoming") return day > today && a.status === "BOOKED";
  if (tab === "To complete") return a.status === "BOOKED" && new Date(a.end_time) < new Date();
  if (tab === "Completed") return a.status === "COMPLETED";
  if (tab === "Cancelled") return a.status === "CANCELLED";
  return true;
}

export default function DoctorAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [tab, setTab] = useState("Today");
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = () =>
    getDoctorAppointments()
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function handleComplete(a) {
    if (!window.confirm(`Mark the appointment with ${a.patient_name} as completed?`)) return;
    setError("");
    setSuccess("");
    setBusyId(a.id);
    try {
      await completeAppointment(a.id);
      setSuccess("Appointment marked as completed");
      await load();
    } catch (err) {
      setError(err.message);
    }
    setBusyId(null);
  }

  const today = dayKey(new Date());
  const counts = useMemo(
    () => Object.fromEntries(TABS.map((t) => [t, appointments.filter((a) => inTab(a, t, today)).length])),
    [appointments, today]
  );

  const term = search.trim().toLowerCase();
  const shown = appointments
    .filter((a) => inTab(a, tab, today))
    .filter((a) =>
      !term ||
      a.patient_name?.toLowerCase().includes(term) ||
      a.patient_phone?.includes(term)
    )
    .sort((x, y) => new Date(x.start_time) - new Date(y.start_time));
  if (["Completed", "Cancelled", "All"].includes(tab)) shown.reverse(); // newest first

  const groups = [];
  shown.forEach((a) => {
    const key = dayKey(a.start_time);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(a);
    else groups.push({ key, items: [a] });
  });

  return (
    <div className="container my-4" style={{ maxWidth: 900 }}>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-2 mb-3">
        <div>
          <h3 className="mb-0">Appointments</h3>
          <small className="text-muted">Your patients, day by day</small>
        </div>
        <input className="form-control w-auto" placeholder="Search patient name or phone"
          value={search} onChange={(e) => setSearch(e.target.value)} />
      </div>

      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <ul className="nav nav-pills flex-wrap gap-1 mb-3">
        {TABS.map((t) => (
          <li className="nav-item" key={t}>
            <button className={`nav-link ${tab === t ? "active" : ""}`} onClick={() => setTab(t)}>
              {t}{" "}
              <span className={`badge ${
                tab === t ? "bg-light text-dark"
                  : t === "To complete" && counts[t] > 0 ? "bg-danger" : "bg-secondary"
              }`}>{counts[t]}</span>
            </button>
          </li>
        ))}
      </ul>

      {loading ? (
        <LoadingSpinner text="Loading appointments..." />
      ) : groups.length === 0 ? (
        <div className="text-center text-muted py-5">
          <i className="bi bi-calendar-x fs-1"></i>
          <p className="mt-2 mb-0">{search ? "No patients match your search." : EMPTY[tab]}</p>
        </div>
      ) : (
        groups.map((g) => (
          <div key={g.key}>
            <h6 className="text-uppercase text-muted mt-4 mb-2">{dayTitle(g.key)}</h6>
            {g.items.map((a) => (
              <div className="card mb-2 shadow-sm" key={a.id}>
                <div className="card-body d-flex flex-wrap align-items-center gap-3">
                  <div className="text-center rounded bg-light px-3 py-2" style={{ minWidth: 120 }}>
                    <div className="fw-bold">{timeText(a.start_time)}</div>
                    <small className="text-muted">to {timeText(a.end_time)}</small>
                  </div>

                  <div className="flex-grow-1">
                    <div className="fw-semibold">{a.patient_name}</div>
                    <small className="text-muted">
                      {a.patient_phone ? (
                        <a href={`tel:${a.patient_phone}`} className="text-muted text-decoration-none">
                          <i className="bi bi-telephone me-1"></i>{a.patient_phone}
                        </a>
                      ) : "No phone"}
                      {" · "}Fee ₹{Number(a.doctor_fee).toFixed(2)}
                    </small>
                  </div>

                  <StatusBadge status={a.status} />

                  <div className="d-flex gap-2">
                    {a.status === "BOOKED" && (
                      <button className="btn btn-success btn-sm" disabled={busyId === a.id}
                        onClick={() => handleComplete(a)}>
                        {busyId === a.id ? "Saving..." : "Mark completed"}
                      </button>
                    )}
                    {a.status !== "CANCELLED" && (
                      <Link className="btn btn-outline-primary btn-sm"
                        to={`/doctor/prescriptions/${a.id}`}>Prescription</Link>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        ))
      )}
    </div>
  );
}