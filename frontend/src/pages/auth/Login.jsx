import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { loginUser } from "../../services/api";
import { useAuth } from "../../context/AuthContext";
import "./auth.css";

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const navigate = useNavigate();
  const { login } = useAuth();

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    try {
      const data = await loginUser(email, password);
      login(data.token, data.user);
      navigate(`/${data.user.role}/dashboard`);
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <div className="text-center mb-4">
          <i className="bi bi-heart-pulse text-primary fs-1"></i>
          <h3 className="mb-0">Welcome back</h3>
          <small className="text-muted">Login to your account</small>
        </div>

        {error && <div className="alert alert-danger">{error}</div>}

        <form onSubmit={handleSubmit}>
          <input className="form-control mb-3" type="email" placeholder="Email"
            value={email} onChange={(e) => setEmail(e.target.value)} required />
          <input className="form-control mb-3" type="password" placeholder="Password"
            value={password} onChange={(e) => setPassword(e.target.value)} required />
          <button className="btn btn-primary w-100">Login</button>
        </form>

        <hr />
        <p className="text-center mb-1">
          New patient? <Link to="/register/user">Create an account</Link>
        </p>
        <p className="text-center mb-0">
          Are you a doctor? <Link to="/register/doctor">Register as a doctor</Link>
        </p>
      </div>
    </div>
  );
}