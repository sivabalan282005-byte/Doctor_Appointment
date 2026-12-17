import { Link } from "react-router-dom";

export default function Unauthorized() {
  return (
    <div className="container text-center mt-5">
      <h3>Access denied</h3>
      <p className="text-muted">You don't have permission to open this page.</p>
      <Link to="/login" className="btn btn-primary">Back to login</Link>
    </div>
  );
}