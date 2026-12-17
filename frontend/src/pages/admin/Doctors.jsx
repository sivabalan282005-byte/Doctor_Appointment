// import { useEffect, useState } from "react";
// import { getAdminDoctors, setApproval, getCertificate } from "../../services/api";

// export default function Doctors() {
//   const [doctors, setDoctors] = useState([]);
//   const [error, setError] = useState("");

//   const load = () =>
//     getAdminDoctors().then(setDoctors).catch((err) => setError(err.message));

//   useEffect(() => { load(); }, []);

//   async function changeStatus(id, status) {
//     try {
//       await setApproval(id, status);
//       await load();
//     } catch (err) {
//       setError(err.message);
//     }
//   }

//   async function viewCertificate(id) {
//     const tab = window.open("", "_blank");
//     try {
//       tab.location = URL.createObjectURL(await getCertificate(id));
//     } catch (err) {
//       tab.close();
//       setError(err.message);
//     }
//   }

//   return (
//     <div className="container mt-5">
//       <h3>Doctor Approval</h3>
//       {error && <div className="alert alert-danger">{error}</div>}
//       <table className="table">
//         <thead>
//           <tr><th>Name</th><th>Specialization</th><th>Status</th><th>Actions</th></tr>
//         </thead>
//         <tbody>
//           {doctors.map((d) => (
//             <tr key={d.id}>
//               <td>{d.User?.name}</td>
//               <td>{d.specialization}</td>
//               <td>{d.approval_status}</td>
//               <td>
//                 <button className="btn btn-sm btn-secondary me-2"
//                   onClick={() => viewCertificate(d.id)}>Certificate</button>
//                 <button className="btn btn-sm btn-success me-2"
//                   onClick={() => changeStatus(d.id, "APPROVED")}>Approve</button>
//                 <button className="btn btn-sm btn-danger"
//                   onClick={() => changeStatus(d.id, "REJECTED")}>Reject</button>
//               </td>
//             </tr>
//           ))}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// New

import { useEffect, useState } from "react";
import {
  getAdminDoctors,
  setApproval,
  getCertificate,
} from "../../services/api";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";

export default function Doctors() {
  const [doctors, setDoctors] = useState([]);
  const [error, setError] = useState("");

  const pagination = usePagination(doctors, 10);

  const load = () =>
    getAdminDoctors()
      .then(setDoctors)
      .catch((err) => setError(err.message));

  useEffect(() => {
    load();
  }, []);

  async function changeStatus(id, status) {
    try {
      await setApproval(id, status);
      await load();
    } catch (err) {
      setError(err.message);
    }
  }

  async function viewCertificate(id) {
    const tab = window.open("", "_blank");

    if (!tab) {
      setError("Please allow pop-ups to view the certificate.");
      return;
    }

    try {
      tab.location = URL.createObjectURL(await getCertificate(id));
    } catch (err) {
      tab.close();
      setError(err.message);
    }
  }

  return (
    <div className="container mt-5">
      <h3>Doctor Approval</h3>

      {error && <div className="alert alert-danger">{error}</div>}

      <table className="table">
        <thead>
          <tr>
            <th>Name</th>
            <th>Specialization</th>
            <th>Status</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {pagination.pageItems.map((d) => (
            <tr key={d.id}>
              <td>{d.User?.name}</td>
              <td>{d.specialization}</td>
              <td>{d.approval_status}</td>
              <td>
                <button
                  className="btn btn-sm btn-secondary me-2"
                  onClick={() => viewCertificate(d.id)}
                >
                  Certificate
                </button>

                <button
                  className="btn btn-sm btn-success me-2"
                  onClick={() => changeStatus(d.id, "APPROVED")}
                >
                  Approve
                </button>

                <button
                  className="btn btn-sm btn-danger"
                  onClick={() => changeStatus(d.id, "REJECTED")}
                >
                  Reject
                </button>
              </td>
            </tr>
          ))}

          {doctors.length === 0 && (
            <tr>
              <td colSpan={4}>No doctors found</td>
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

