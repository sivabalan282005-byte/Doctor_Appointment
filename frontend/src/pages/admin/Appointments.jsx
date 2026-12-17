// import { useEffect, useState } from "react";
// import { getAdminAppointments } from "../../services/api";

// const dateTime = {
//   timeZone: "Asia/Kolkata", day: "numeric", month: "short",
//   year: "numeric", hour: "2-digit", minute: "2-digit",
// };


// //View All Appointments
// export default function Appointments() {
//   const [appointments, setAppointments] = useState([]);
//   const [status, setStatus] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     setError("");
//     getAdminAppointments(status).then(setAppointments).catch((err) => setError(err.message));
//   }, [status]);

//   return (
//     <div className="container mt-5">
//       <div className="d-flex justify-content-between align-items-center mb-3">
//         <h3 className="mb-0">All Appointments</h3>
//         <select className="form-select w-auto" value={status}
//           onChange={(e) => setStatus(e.target.value)}>
//           <option value="">All statuses</option>
//           <option value="BOOKED">Booked</option>
//           <option value="COMPLETED">Completed</option>
//           <option value="CANCELLED">Cancelled</option>
//         </select>
//       </div>

//       {error && <div className="alert alert-danger">{error}</div>}
//       <table className="table">
//         <thead>
//           <tr>
//             <th>ID</th><th>Patient</th><th>Doctor</th>
//             <th>Date and time</th><th>Fee</th><th>Status</th>
//           </tr>
//         </thead>
//         <tbody>
//           {appointments.map((a) => (
//             <tr key={a.id}>
//               <td>{a.id}</td>
//               <td>{a.patient_name}</td>
//               <td>Dr. {a.doctor_name} ({a.specialization})</td>
//               <td>{new Date(a.start_time).toLocaleString("en-IN", dateTime)}</td>
//               <td>₹{Number(a.total_fee).toFixed(2)}</td>
//               <td>{a.status}</td>
//             </tr>
//           ))}
//           {appointments.length === 0 && <tr><td colSpan={6}>No appointments found</td></tr>}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// New

import { useEffect, useState } from "react";
import { getAdminAppointments } from "../../services/api";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";

const dateTime = {
  timeZone: "Asia/Kolkata",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
};

export default function Appointments() {
  const [appointments, setAppointments] = useState([]);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const pagination = usePagination(appointments, 10);

  useEffect(() => {
    let active = true;

    setError("");

    getAdminAppointments(status)
      .then((data) => {
        if (active) setAppointments(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [status]);

  function handleStatusChange(e) {
    setStatus(e.target.value);
    pagination.setPage(1);
    setAppointments([]);
  }

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">All Appointments</h3>

        <select
          className="form-select w-auto"
          value={status}
          onChange={handleStatusChange}
        >
          <option value="">All statuses</option>
          <option value="BOOKED">Booked</option>
          <option value="COMPLETED">Completed</option>
          <option value="CANCELLED">Cancelled</option>
        </select>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Patient</th>
            <th>Doctor</th>
            <th>Date and time</th>
            <th>Fee</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {pagination.pageItems.map((a) => (
            <tr key={a.id}>
              <td>{a.id}</td>
              <td>{a.patient_name}</td>
              <td>
                Dr. {a.doctor_name} ({a.specialization})
              </td>
              <td>
                {new Date(a.start_time).toLocaleString(
                  "en-IN",
                  dateTime
                )}
              </td>
              <td>₹{Number(a.total_fee).toFixed(2)}</td>
              <td>{a.status}</td>
            </tr>
          ))}

          {appointments.length === 0 && (
            <tr>
              <td colSpan={6}>No appointments found</td>
            </tr>
          )}
        </tbody>
      </table>

      <Pagination
        {...pagination}
        onChange={pagination.setPage}
      />
    </div>
  );
}