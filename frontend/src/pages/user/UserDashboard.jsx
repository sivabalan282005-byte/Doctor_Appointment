import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";
import { money, dateTime } from "../../utils/format";

const BASE_URL = "http://localhost:5000/api";

export default function UserDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${BASE_URL}/dashboard/user`, {
      headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
    })
      .then(async (res) => {
        const body = await res.json().catch(() => ({}));
        if (!res.ok) throw new Error(body.message || "Could not load dashboard");
        return body;
      })
      .then(setData)
      .catch((e) => setError(e.message));
  }, []);

  if (error) return <div className="alert alert-danger">{error}</div>;
  if (!data) return <LoadingSpinner />;

  return (
    <>
      <h4 className="mb-3">Patient dashboard</h4>

      <div className="row g-3 mb-4">
        <div className="col-12 col-md-4">
          <StatCard icon="bi-calendar3" label="Appointments" value={data.total} />
        </div>
        <div className="col-6 col-md-4">
          <StatCard icon="bi-clock" label="Upcoming" value={data.upcoming} />
        </div>
        <div className="col-6 col-md-4">
          <StatCard icon="bi-check2-square" label="Completed" value={data.completed} />
        </div>
      </div>

      <h5>Upcoming appointment</h5>
      {data.next ? (
        <div className="card border-0 shadow-sm rounded-4">
          <div className="card-body d-flex justify-content-between align-items-start">
            <div>
              <div className="fw-semibold">Dr. {data.next.doctor_name}</div>
              <div className="text-muted small">{data.next.specialization}</div>
              <div>{dateTime(data.next.start_time)}</div>
              <div>Consultation: {money(data.next.total_fee)}</div>
            </div>
            <StatusBadge status={data.next.status} />
          </div>
        </div>
      ) : (
        <div className="text-muted">
          No upcoming appointments. <Link to="/user/doctors">Find a doctor</Link>
        </div>
      )}
    </>
  );
}