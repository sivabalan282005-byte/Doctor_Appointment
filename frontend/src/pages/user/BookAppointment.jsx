import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import { getDoctorSlots, bookAppointment } from "../../services/api";

const timeFormat = { timeZone: "Asia/Kolkata", hour: "2-digit", minute: "2-digit" };
const dateFormat = { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" };

export default function BookAppointment() {
  const { doctorId } = useParams();
  const [slots, setSlots] = useState([]);
  const [selected, setSelected] = useState(null);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const load = () =>
    getDoctorSlots(doctorId).then(setSlots).catch((err) => setError(err.message));

  useEffect(() => { load(); }, [doctorId]);

  async function handleBook() {
    setError("");
    setSuccess("");
    try {
      const data = await bookAppointment(selected);
      setSuccess(`Appointment booked. Total fee: ₹${data.total_fee ?? ""}`);
    } catch (err) {
      setError(err.message);
    }
    setSelected(null);
    await load();
  }

  return (
    <div className="container my-5" style={{ maxWidth: 600 }}>
      <h3>Book Appointment</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {slots.length === 0 && <p>No free slots available.</p>}
      <div className="d-flex flex-wrap gap-2 mb-4">
        {slots.map((s) => (
          <button key={s.id}
            className={`btn ${selected === s.id ? "btn-primary" : "btn-outline-primary"}`}
            onClick={() => setSelected(s.id)}>
            {new Date(s.start_time).toLocaleDateString("en-IN", dateFormat)},{" "}
            {new Date(s.start_time).toLocaleTimeString("en-IN", timeFormat)}
          </button>
        ))}
      </div>

      <button className="btn btn-success" disabled={!selected} onClick={handleBook}>
        Confirm booking
      </button>
    </div>
  );
}