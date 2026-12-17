import { useEffect, useState } from "react";
import StatCard from "../../components/StatCard";
import LoadingSpinner from "../../components/LoadingSpinner";
import { money } from "../../utils/format";

const BASE_URL = "http://localhost:5000/api";

export default function AdminDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${BASE_URL}/dashboard/admin`, {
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

  const max = Math.max(1, ...data.weekly.map((w) => w.count));

  return (
    <>
      <h4 className="mb-3">Admin dashboard</h4>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-people" label="Registered users" value={data.users} />
        </div>
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-patch-check" label="Approved doctors" value={data.approved_doctors} />
        </div>
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-hourglass-split" label="Pending approvals" value={data.pending_approvals} />
        </div>
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-calendar3" label="Appointments" value={data.appointments} />
        </div>
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-check2-square" label="Completed" value={data.completed} />
        </div>
        <div className="col-6 col-lg-4">
          <StatCard icon="bi-wallet2" label="Calculated commission" value={money(data.commission)} />
        </div>
      </div>

      <div className="card border-0 shadow-sm rounded-4 p-3">
        <h5>Appointments overview</h5>
        <div className="d-flex align-items-end gap-2" style={{ height: 200 }}>
          {data.weekly.map((w) => (
            <div key={w.day} className="flex-fill text-center">
              <div className="small text-muted">{w.count}</div>
              <div
                className="bg-primary rounded-top"
                style={{ height: `${(w.count / max) * 150}px`, minHeight: 4 }}
              />
              <div className="small mt-1">{w.day}</div>
            </div>
          ))}
        </div>
        <div className="text-muted small mt-2">Booked and completed appointments by weekday.</div>
      </div>
    </>
  );
}