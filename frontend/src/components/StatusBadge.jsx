const COLORS = {
  BOOKED: "primary",
  COMPLETED: "success",
  CANCELLED: "danger",
  PENDING: "warning",
  APPROVED: "success",
  REJECTED: "danger",
};

export default function StatusBadge({ status }) {
  return <span className={`badge bg-${COLORS[status] || "secondary"}`}>{status}</span>;
}