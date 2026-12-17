// import { useEffect, useState } from "react";
// import {
//   getMyAppointments, cancelAppointment, getNextSlot, rescheduleAppointment,
// } from "../../services/api";

// const dateTime = {
//   timeZone: "Asia/Kolkata", day: "numeric", month: "short",
//   year: "numeric", hour: "2-digit", minute: "2-digit",
// };
// const fmt = (d) => new Date(d).toLocaleString("en-IN", dateTime);

// //My Appointments
// export default function MyAppointments() {
//   const [appointments, setAppointments] = useState([]);
//   const [proposal, setProposal] = useState(null);
//   const [error, setError] = useState("");
//   const [success, setSuccess] = useState("");

//   const load = () =>
//     getMyAppointments().then(setAppointments).catch((err) => setError(err.message));
//   useEffect(() => { load(); }, []);

//   async function handleCancel(id) {
//     if (!window.confirm("Cancel this appointment?")) return;
//     setError("");
//     setSuccess("");
//     try {
//       await cancelAppointment(id);
//       setSuccess("Appointment cancelled");
//       await load();
//     } catch (err) {
//       setError(err.message);
//     }
//   }

//   async function handleReschedule(id) {
//     setError("");
//     setSuccess("");
//     try {
//       const data = await getNextSlot(id);
//       setProposal({ id, ...data });
//     } catch (err) {
//       setError(err.message);
//     }
//   }

//   async function confirmReschedule() {
//     try {
//       await rescheduleAppointment(proposal.id, proposal.next.id);
//       setSuccess("Appointment rescheduled");
//     } catch (err) {
//       setError(err.message);
//     }
//     setProposal(null);
//     await load();
//   }

//   return (
//     <div className="container mt-5">
//       <h3>My Appointments</h3>
//       {error && <div className="alert alert-danger">{error}</div>}
//       {success && <div className="alert alert-success">{success}</div>}
//       <table className="table">
//         <thead>
//           <tr><th>Doctor</th><th>Date and time</th><th>Fee</th><th>Status</th><th></th></tr>
//         </thead>
//         <tbody>
//           {appointments.map((a) => (
//             <tr key={a.id}>
//               <td>Dr. {a.doctor_name} ({a.specialization})</td>
//               <td>{fmt(a.start_time)}</td>
//               <td>₹{Number(a.total_fee).toFixed(2)}</td>
//               <td>{a.status}</td>
//               <td>
//                 {a.status === "BOOKED" && (
//                   <>
//                     <button className="btn btn-sm btn-outline-primary me-2"
//                       onClick={() => handleReschedule(a.id)}>Reschedule</button>
//                     <button className="btn btn-sm btn-outline-danger"
//                       onClick={() => handleCancel(a.id)}>Cancel</button>
//                   </>
//                 )}
//               </td>
//             </tr>
//           ))}
//           {appointments.length === 0 && <tr><td colSpan={5}>No appointments yet</td></tr>}
//         </tbody>
//       </table>

//       {proposal && (
//         <>
//           <div className="modal d-block" tabIndex="-1">
//             <div className="modal-dialog">
//               <div className="modal-content">
//                 <div className="modal-header">
//                   <h5 className="modal-title">Reschedule appointment</h5>
//                 </div>
//                 <div className="modal-body">
//                   <p className="mb-1 text-muted">Current appointment</p>
//                   <p><strong>{fmt(proposal.current.start_time)}</strong></p>
//                   <p className="mb-1 text-muted">Next available appointment</p>
//                   <p><strong>{fmt(proposal.next.start_time)}</strong></p>
//                   <p className="mb-0">Your existing appointment fee will remain unchanged.</p>
//                 </div>
//                 <div className="modal-footer">
//                   <button className="btn btn-secondary"
//                     onClick={() => setProposal(null)}>Keep appointment</button>
//                   <button className="btn btn-primary"
//                     onClick={confirmReschedule}>Confirm reschedule</button>
//                 </div>
//               </div>
//             </div>
//           </div>
//           <div className="modal-backdrop show"></div>
//         </>
//       )}
//     </div>
//   );
// }


// New

import { useEffect, useState } from "react";
import {
  getMyAppointments, cancelAppointment, getNextSlot, rescheduleAppointment,
} from "../../services/api";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import StatusBadge from "../../components/StatusBadge";
import LoadingSpinner from "../../components/LoadingSpinner";

const PAGE_SIZE = 10;

const dateTime = {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short",
  year: "numeric", hour: "2-digit", minute: "2-digit",
};
const fmt = (d) => new Date(d).toLocaleString("en-IN", dateTime);

//My Appointments
export default function MyAppointments() {
  const [appointments, setAppointments] = useState([]);
  const [proposal, setProposal] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const { page, setPage, totalPages, pageItems, from, to, total } =
    usePagination(appointments, PAGE_SIZE);

  const load = () =>
    getMyAppointments()
      .then(setAppointments)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  async function handleCancel(id) {
    if (!window.confirm("Cancel this appointment?")) return;
    setError("");
    setSuccess("");
    try {
      await cancelAppointment(id);
      setSuccess("Appointment cancelled");
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function handleReschedule(id) {
    setError("");
    setSuccess("");
    try {
      const data = await getNextSlot(id);
      setProposal({ id, ...data });
    } catch (err) {
      setError(err.message);
    }
  }

  async function confirmReschedule() {
    try {
      await rescheduleAppointment(proposal.id, proposal.next.id);
      setSuccess("Appointment rescheduled");
    } catch (err) {
      setError(err.message);
    }
    setProposal(null);
    await load();
  }

  return (
    <div>
      <h3 className="mb-3">My Appointments</h3>
      {error && <div className="alert alert-danger">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <div className="card border-0 shadow-sm rounded-4 p-3">
          <div className="table-responsive">
            <table className="table align-middle mb-0">
              <thead>
                <tr><th>Doctor</th><th>Date and time</th><th>Fee</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {pageItems.map((a) => (
                  <tr key={a.id}>
                    <td>Dr. {a.doctor_name} ({a.specialization})</td>
                    <td>{fmt(a.start_time)}</td>
                    <td>₹{Number(a.total_fee).toFixed(2)}</td>
                    <td><StatusBadge status={a.status} /></td>
                    <td className="text-nowrap">
                      {a.status === "BOOKED" && (
                        <>
                          <button className="btn btn-sm btn-outline-primary me-2"
                            onClick={() => handleReschedule(a.id)}>Reschedule</button>
                          <button className="btn btn-sm btn-outline-danger"
                            onClick={() => handleCancel(a.id)}>Cancel</button>
                        </>
                      )}
                    </td>
                  </tr>
                ))}
                {appointments.length === 0 && (
                  <tr><td colSpan={5} className="text-center text-muted py-4">No appointments yet</td></tr>
                )}
              </tbody>
            </table>
          </div>

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={setPage}
            from={from}
            to={to}
            total={total}
          />
        </div>
      )}

      {proposal && (
        <>
          <div className="modal d-block" tabIndex="-1">
            <div className="modal-dialog">
              <div className="modal-content">
                <div className="modal-header">
                  <h5 className="modal-title">Reschedule appointment</h5>
                </div>
                <div className="modal-body">
                  <p className="mb-1 text-muted">Current appointment</p>
                  <p><strong>{fmt(proposal.current.start_time)}</strong></p>
                  <p className="mb-1 text-muted">Next available appointment</p>
                  <p><strong>{fmt(proposal.next.start_time)}</strong></p>
                  <p className="mb-0">Your existing appointment fee will remain unchanged.</p>
                </div>
                <div className="modal-footer">
                  <button className="btn btn-secondary"
                    onClick={() => setProposal(null)}>Keep appointment</button>
                  <button className="btn btn-primary"
                    onClick={confirmReschedule}>Confirm reschedule</button>
                </div>
              </div>
            </div>
          </div>
          <div className="modal-backdrop show"></div>
        </>
      )}
    </div>
  );
}