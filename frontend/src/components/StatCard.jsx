export default function StatCard({ icon, label, value }) {
  return (
    <div className="card border-0 shadow-sm rounded-4 h-100">
      <div className="card-body">
        <div className="text-muted small">
          <i className={`bi ${icon} me-1`} />
          {label}
        </div>
        <div className="fs-2 fw-semibold">{value}</div>
      </div>
    </div>
  );
}