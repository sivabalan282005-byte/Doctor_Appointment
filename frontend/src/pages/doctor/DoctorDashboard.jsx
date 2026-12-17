import { useEffect, useState } from "react";
import StatCard from "../../components/StatCard";
import StatusBadge from "../../components/StatusBadge";
import DataTable from "../../components/DataTable";
import LoadingSpinner from "../../components/LoadingSpinner";
import { money } from "../../utils/format";

const BASE_URL = "http://localhost:5000/api";

export default function DoctorDashboard() {
  const [data, setData] = useState(null);
  const [error, setError] = useState("");

  useEffect(() => {
    fetch(`${BASE_URL}/dashboard/doctor`, {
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

  const columns = [
    { key: "patient_name", label: "Patient" },
    {
      key: "start_time",
      label: "Time",
      render: (r) =>
        new Date(r.start_time).toLocaleTimeString("en-IN", { timeStyle: "short" }),
    },
    { key: "status", label: "Status", render: (r) => <StatusBadge status={r.status} /> },
  ];

  return (
    <>
      <h4 className="mb-3">Doctor dashboard</h4>

      <div className="row g-3 mb-4">
        <div className="col-6 col-lg-3">
          <StatCard icon="bi-calendar-event" label="Today's appointments" value={data.today_count} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon="bi-clock" label="Available slots" value={data.available_slots} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon="bi-check2-square" label="Completed" value={data.completed} />
        </div>
        <div className="col-6 col-lg-3">
          <StatCard icon="bi-wallet2" label="Consultation earnings*" value={money(data.earnings)} />
        </div>
      </div>

      <h5>Today's appointments</h5>
      <div className="card border-0 shadow-sm rounded-4 p-3">
        <DataTable columns={columns} rows={data.today} empty="No appointments today" />
        <div className="text-muted small">
          *Calculated consultation fees, not actual payment receipts.
        </div>
      </div>
    </>
  );
}