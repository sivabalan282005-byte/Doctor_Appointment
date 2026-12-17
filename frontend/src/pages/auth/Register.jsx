import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { registerUser } from "../../services/api";
import "./auth.css";

export default function Register() {
  const [form, setForm] = useState({ name: "", email: "", phone: "", password: "" });
  const [error, setError] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      await registerUser(form);
      navigate("/login");
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4">
          <i className="bi bi-heart-pulse text-primary fs-1"></i>
          <h3 className="mb-0">Create your account</h3>
          <small className="text-muted">Book doctors and manage your visits</small>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit} autoComplete="off">
          <input className="form-control mb-3" name="name" placeholder="Full name"
            autoComplete="off"
            value={form.name} onChange={handleChange} required />
          <input className="form-control mb-3" name="email" type="email" placeholder="Email"
            autoComplete="off"
            value={form.email} onChange={handleChange} required />
          <input className="form-control mb-3" name="phone" placeholder="Phone"
            autoComplete="off"
            value={form.phone} onChange={handleChange} />
          <input className="form-control mb-3" name="password" type="password"
            placeholder="Password (8+ characters)" minLength={8}
            autoComplete="new-password"
            value={form.password} onChange={handleChange} required />
          <button className="btn btn-primary w-100">Register</button>
        </form>

        <hr />
        <p className="text-center mb-0">
          Already have an account? <Link to="/login">Login</Link>
        </p>
      </div>
    </div>
  );
}