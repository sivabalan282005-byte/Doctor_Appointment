import { useState } from "react";
import { Link } from "react-router-dom";
import { registerDoctor } from "../../services/api";
import "./auth.css";

const fields = [
  ["name", "Full name", "text"],
  ["email", "Email", "email"],
  ["phone", "Phone", "text"],
  ["password", "Password (8+ characters)", "password"],
  ["specialization", "Specialization", "text"],
  ["qualification", "Qualification", "text"],
  ["experience", "Experience (years)", "number"],
  ["consultation_fee", "Consultation fee (₹)", "number"],
];

export default function RegisterDoctor() {
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  async function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    setError("");
    setSuccess("");
    try {
      const data = await registerDoctor(new FormData(form));
      setSuccess(data.message);
      form.reset();
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card auth-card-wide">
        <div className="text-center mb-4">
          <i className="bi bi-heart-pulse text-primary fs-1"></i>
          <h3 className="mb-0">Doctor registration</h3>
          <small className="text-muted">Your account is activated after the admin checks your certificate</small>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}
        {success && <div className="alert alert-success">{success}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <div className="row g-3">
            {fields.map(([name, label, type]) => (
              <div className="col-md-6" key={name}>
                <input className="form-control" name={name} type={type}
                  placeholder={label} min={type === "number" ? 0 : undefined}
                  minLength={name === "password" ? 8 : undefined}
                  autoComplete={name === "password" ? "new-password" : "off"}
                  required={name !== "phone" && name !== "experience"} />
              </div>
            ))}
            <div className="col-12">
              <label className="form-label">Qualification certificate (PDF, JPG or PNG, max 2 MB)</label>
              <input className="form-control" name="certificate" type="file"
                accept=".pdf,.jpg,.jpeg,.png" required />
            </div>
            <div className="col-12">
              <button className="btn btn-primary w-100">Register</button>
            </div>
          </div>
        </form>

        <hr />
        <p className="text-center mb-0">
          Already registered? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}