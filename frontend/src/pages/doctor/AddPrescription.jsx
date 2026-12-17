import { useEffect, useState } from "react";
import { useParams, Link } from "react-router-dom";
import { getPrescription, savePrescription } from "../../services/api";

const emptyMedicine = { name: "", dosage: "", days: "" };


//Add/Edit Prescription
export default function AddPrescription() {
  const { appointmentId } = useParams();
  const [form, setForm] = useState({ diagnosis: "", instructions: "", follow_up_date: "" });
  const [medicines, setMedicines] = useState([{ ...emptyMedicine }]);
  const [exists, setExists] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  useEffect(() => {
    getPrescription(appointmentId)
      .then((p) => {
        setExists(true);
        setForm({
          diagnosis: p.diagnosis,
          instructions: p.instructions || "",
          follow_up_date: p.follow_up_date || "",
        });
        setMedicines(p.medicines);
      })
      .catch((err) => {
        if (err.message !== "Prescription not found") setError(err.message);
      });
  }, [appointmentId]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const changeMedicine = (index, e) =>
    setMedicines(
      medicines.map((m, i) => (i === index ? { ...m, [e.target.name]: e.target.value } : m))
    );
  const addMedicine = () => setMedicines([...medicines, { ...emptyMedicine }]);
  const removeMedicine = (index) => setMedicines(medicines.filter((_, i) => i !== index));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSuccess("");
    try {
      await savePrescription(
        appointmentId,
        { ...form, medicines: medicines.map((m) => ({ ...m, days: Number(m.days) })) },
        exists
      );
      setSuccess(exists ? "Prescription updated" : "Prescription saved");
      setExists(true);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="container my-5" style={{ maxWidth: 650 }}>
      <h3>{exists ? "Edit Prescription" : "Add Prescription"}</h3>
      <p className="text-muted">Appointment {appointmentId}</p>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <form onSubmit={handleSubmit}>
        <label className="form-label">Diagnosis</label>
        <textarea className="form-control mb-3" name="diagnosis" rows={2}
          value={form.diagnosis} onChange={handleChange} required />

        <label className="form-label">Medicines</label>
        {medicines.map((m, i) => (
          <div className="row g-2 mb-2" key={i}>
            <div className="col-md-4">
              <input className="form-control" name="name" placeholder="Medicine name"
                value={m.name} onChange={(e) => changeMedicine(i, e)} required />
            </div>
            <div className="col-md-4">
              <input className="form-control" name="dosage" placeholder="Dosage"
                value={m.dosage} onChange={(e) => changeMedicine(i, e)} required />
            </div>
            <div className="col-md-2">
              <input className="form-control" name="days" type="number" min="1" max="365"
                placeholder="Days" value={m.days}
                onChange={(e) => changeMedicine(i, e)} required />
            </div>
            <div className="col-md-2">
              <button type="button" className="btn btn-outline-danger w-100"
                disabled={medicines.length === 1}
                onClick={() => removeMedicine(i)}>Remove</button>
            </div>
          </div>
        ))}
        <button type="button" className="btn btn-sm btn-outline-secondary mb-3"
          onClick={addMedicine}>+ Add medicine</button>

        <label className="form-label d-block">Instructions</label>
        <textarea className="form-control mb-3" name="instructions" rows={2}
          value={form.instructions} onChange={handleChange} />

        <label className="form-label">Follow-up date (optional)</label>
        <input className="form-control mb-3" type="date" name="follow_up_date"
          value={form.follow_up_date} onChange={handleChange} />

        <button className="btn btn-primary me-2">Save prescription</button>
        <Link className="btn btn-outline-secondary" to="/doctor/appointments">Back</Link>
      </form>
    </div>
  );
}