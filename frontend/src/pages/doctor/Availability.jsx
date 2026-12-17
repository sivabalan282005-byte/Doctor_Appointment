import { useEffect, useMemo, useState } from "react";
import {
  createSlots, getMySlots, deleteSlot, getDoctorAppointments,
} from "../../services/api";
import LoadingSpinner from "../../components/LoadingSpinner";
import { dayKey, dayTitle, timeText } from "../../utils/dates";

const PRESETS = [
  ["Morning", "09:00", "12:00"],
  ["Afternoon", "14:00", "17:00"],
  ["Evening", "17:00", "20:00"],
];

// same India-time conversion the server uses
const toDate = (date, time) => new Date(`${date}T${time}:00+05:30`);

export default function Availability() {
  const [form, setForm] = useState({
    date: "", start_time: "09:00", end_time: "12:00", duration: 30,
  });
  const [slots, setSlots] = useState([]);
  const [bookedIds, setBookedIds] = useState(new Set());
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [busyId, setBusyId] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function load() {
    try {
      const [mySlots, appointments] = await Promise.all([getMySlots(), getDoctorAppointments()]);
      setSlots(mySlots);
      setBookedIds(
        new Set(appointments.filter((a) => a.status !== "CANCELLED").map((a) => a.slot_id))
      );
    } catch (err) {
      setError(err.message);
    }
    setLoading(false);
  }
  useEffect(() => { load(); }, []);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  // the slots this form would create, worked out in the browser
  const preview = useMemo(() => {
    const { date, start_time, end_time, duration } = form;
    if (!date || !start_time || !end_time) {
      return { list: [], hint: "Pick a date and times to see the slots." };
    }
    const start = toDate(date, start_time);
    const end = toDate(date, end_time);
    const step = Number(duration) * 60 * 1000;
    if (end <= start) return { list: [], hint: "End time must be after the start time." };
    if (start <= new Date()) {
      return { list: [], hint: "That start time has already passed. Pick a later time." };
    }
    const list = [];
    for (let t = start.getTime(); t + step <= end.getTime(); t += step) list.push(new Date(t));
    return list.length
      ? { list, hint: "" }
      : { list, hint: "The time range is shorter than one appointment." };
  }, [form]);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    setSaving(true);
    try {
      const created = await createSlots(form);
      setSuccess(`${created.length} slots created for ${dayTitle(form.date)}`);
      await load();
    } catch (err) {
      setError(err.message);
    }
    setSaving(false);
  }

  async function handleDelete(slot) {
    if (!window.confirm(`Delete the ${timeText(slot.start_time)} slot?`)) return;
    setError("");
    setSuccess("");
    setBusyId(slot.id);
    try {
      await deleteSlot(slot.id);
      setSuccess("Slot deleted");
      await load();
    } catch (err) {
      setError(err.message);
    }
    setBusyId(null);
  }

  const groups = [];
  slots.forEach((s) => {
    const key = dayKey(s.start_time);
    const last = groups[groups.length - 1];
    if (last && last.key === key) last.items.push(s);
    else groups.push({ key, items: [s] });
  });

  const bookedCount = slots.filter((s) => bookedIds.has(s.id)).length;
  const freeCount = slots.length - bookedCount;

  return (
    <div className="container my-4" style={{ maxWidth: 1000 }}>
      <h3 className="mb-0">Manage Availability</h3>
      <small className="text-muted">Publish the times patients can book with you</small>

      {error && <div className="alert alert-danger mt-3">{error}</div>}
      {success && <div className="alert alert-success mt-3">{success}</div>}

      <div className="row g-4 mt-1">
        {/* LEFT: add availability */}
        <div className="col-lg-5">
          <form className="card shadow-sm" onSubmit={handleSubmit}>
            <div className="card-body">
              <h5 className="mb-3">Add availability</h5>

              <label className="form-label">Date</label>
              <input className="form-control mb-3" type="date" name="date"
                min={dayKey(new Date())} value={form.date} onChange={handleChange} required />

              <label className="form-label d-block">Quick times</label>
              <div className="d-flex flex-wrap gap-2 mb-3">
                {PRESETS.map(([label, from, to]) => (
                  <button type="button" key={label}
                    className={`btn btn-sm ${
                      form.start_time === from && form.end_time === to
                        ? "btn-primary" : "btn-outline-primary"}`}
                    onClick={() => setForm({ ...form, start_time: from, end_time: to })}>
                    {label} {from}-{to}
                  </button>
                ))}
              </div>

              <div className="row g-2 mb-3">
                <div className="col-6">
                  <label className="form-label">Start time</label>
                  <input className="form-control" type="time" name="start_time"
                    value={form.start_time} onChange={handleChange} required />
                </div>
                <div className="col-6">
                  <label className="form-label">End time</label>
                  <input className="form-control" type="time" name="end_time"
                    value={form.end_time} onChange={handleChange} required />
                </div>
              </div>

              <label className="form-label">Time per patient</label>
              <select className="form-select mb-3" name="duration"
                value={form.duration} onChange={handleChange}>
                <option value={15}>15 minutes</option>
                <option value={30}>30 minutes</option>
                <option value={45}>45 minutes</option>
                <option value={60}>60 minutes</option>
              </select>

              <div className="border rounded p-2 mb-3 bg-light">
                {preview.list.length > 0 ? (
                  <>
                    <div className="fw-semibold mb-2">
                      This will create {preview.list.length} slot
                      {preview.list.length === 1 ? "" : "s"}
                    </div>
                    <div className="d-flex flex-wrap gap-1">
                      {preview.list.slice(0, 48).map((t) => (
                        <span className="badge bg-white text-dark border" key={t.getTime()}>
                          {timeText(t)}
                        </span>
                      ))}
                    </div>
                  </>
                ) : (
                  <small className="text-muted">{preview.hint}</small>
                )}
              </div>

              <button className="btn btn-primary w-100" disabled={saving || !preview.list.length}>
                {saving ? "Creating..." : `Create ${preview.list.length || ""} slots`}
              </button>
            </div>
          </form>
        </div>

        {/* RIGHT: published slots */}
        <div className="col-lg-7">
          <div className="d-flex justify-content-between align-items-center mb-2">
            <h5 className="mb-0">Your upcoming slots</h5>
            <small className="text-muted">{freeCount} free · {bookedCount} booked</small>
          </div>

          <div className="d-flex gap-3 mb-3 small text-muted">
            <span><span className="badge bg-white text-dark border">9:00 AM</span> free</span>
            <span><span className="badge bg-primary">9:00 AM</span> booked by a patient</span>
          </div>

          {loading ? (
            <LoadingSpinner text="Loading your slots..." />
          ) : groups.length === 0 ? (
            <div className="text-center text-muted py-5 border rounded">
              <i className="bi bi-calendar-plus fs-1"></i>
              <p className="mt-2 mb-0">No upcoming slots yet.<br />Add your first availability on the left.</p>
            </div>
          ) : (
            groups.map((g) => (
              <div className="card mb-3 shadow-sm" key={g.key}>
                <div className="card-body">
                  <h6 className="mb-3">{dayTitle(g.key)}</h6>
                  <div className="d-flex flex-wrap gap-2">
                    {g.items.map((s) => {
                      const booked = bookedIds.has(s.id);
                      return (
                        <div key={s.id}
                          className={`rounded border px-2 py-1 d-flex align-items-center gap-2 ${
                            booked ? "bg-primary text-white border-primary" : "bg-white"}`}>
                          <span>{timeText(s.start_time)}</span>
                          {booked ? (
                            <i className="bi bi-person-check" title="Booked"></i>
                          ) : (
                            <button type="button" title="Delete this slot"
                              className="btn btn-link text-danger p-0"
                              disabled={busyId === s.id}
                              onClick={() => handleDelete(s)}>
                              <i className="bi bi-trash"></i>
                            </button>
                          )}
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}