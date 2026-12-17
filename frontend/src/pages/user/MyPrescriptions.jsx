// import { useEffect, useState } from "react";
// import { getMyPrescriptions } from "../../services/api";

// const dateTime = {
//   timeZone: "Asia/Kolkata", day: "numeric", month: "short",
//   year: "numeric", hour: "2-digit", minute: "2-digit",
// };
// const dateOnly = { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" };

// export default function MyPrescriptions() {
//   const [prescriptions, setPrescriptions] = useState([]);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     getMyPrescriptions().then(setPrescriptions).catch((err) => setError(err.message));
//   }, []);

//   return (
//     <div className="container my-5" style={{ maxWidth: 700 }}>
//       <h3>My Prescriptions</h3>
//       {error && <div className="alert alert-danger">{error}</div>}
//       {prescriptions.length === 0 && !error && <p>No prescriptions yet.</p>}

//       {prescriptions.map((p) => (
//         <div className="card mb-3" key={p.id}>
//           <div className="card-body">
//             <h5 className="card-title mb-0">Dr. {p.doctor_name}</h5>
//             <p className="text-muted">
//               {p.specialization} · {new Date(p.start_time).toLocaleString("en-IN", dateTime)}
//             </p>

//             <p className="mb-1"><strong>Diagnosis:</strong> {p.diagnosis}</p>

//             <table className="table table-sm mt-2">
//               <thead><tr><th>Medicine</th><th>Dosage</th><th>Days</th></tr></thead>
//               <tbody>
//                 {p.medicines.map((m, i) => (
//                   <tr key={i}><td>{m.name}</td><td>{m.dosage}</td><td>{m.days}</td></tr>
//                 ))}
//               </tbody>
//             </table>

//             {p.instructions && (
//               <p className="mb-1"><strong>Instructions:</strong> {p.instructions}</p>
//             )}
//             {p.follow_up_date && (
//               <p className="mb-0">
//                 <strong>Follow-up:</strong>{" "}
//                 {new Date(p.follow_up_date).toLocaleDateString("en-IN", dateOnly)}
//               </p>
//             )}
//           </div>
//         </div>
//       ))}
//     </div>
//   );
// }


// New

import { useEffect, useState } from "react";
import { getMyPrescriptions } from "../../services/api";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import LoadingSpinner from "../../components/LoadingSpinner";

const PAGE_SIZE = 2;

const dateTime = {
  timeZone: "Asia/Kolkata", day: "numeric", month: "short",
  year: "numeric", hour: "2-digit", minute: "2-digit",
};
const dateOnly = { timeZone: "Asia/Kolkata", day: "numeric", month: "short", year: "numeric" };

export default function MyPrescriptions() {
  const [prescriptions, setPrescriptions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { page, setPage, totalPages, pageItems, from, to, total } =
    usePagination(prescriptions, PAGE_SIZE);

  useEffect(() => {
    getMyPrescriptions()
      .then(setPrescriptions)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div style={{ maxWidth: 800 }}>
      <h3 className="mb-3">My Prescriptions</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <LoadingSpinner />
      ) : (
        <>
          {prescriptions.length === 0 && !error && <p>No prescriptions yet.</p>}

          {pageItems.map((p) => (
            <div className="card border-0 shadow-sm rounded-4 mb-3" key={p.id}>
              <div className="card-body">
                <h5 className="card-title mb-0">Dr. {p.doctor_name}</h5>
                <p className="text-muted">
                  {p.specialization} · {new Date(p.start_time).toLocaleString("en-IN", dateTime)}
                </p>

                <p className="mb-1"><strong>Diagnosis:</strong> {p.diagnosis}</p>

                <div className="table-responsive">
                  <table className="table table-sm mt-2">
                    <thead><tr><th>Medicine</th><th>Dosage</th><th>Days</th></tr></thead>
                    <tbody>
                      {(p.medicines || []).map((m, i) => (
                        <tr key={i}><td>{m.name}</td><td>{m.dosage}</td><td>{m.days}</td></tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                {p.instructions && (
                  <p className="mb-1"><strong>Instructions:</strong> {p.instructions}</p>
                )}
                {p.follow_up_date && (
                  <p className="mb-0">
                    <strong>Follow-up:</strong>{" "}
                    {new Date(p.follow_up_date).toLocaleDateString("en-IN", dateOnly)}
                  </p>
                )}
              </div>
            </div>
          ))}

          <Pagination
            page={page}
            totalPages={totalPages}
            onChange={changePage}
            from={from}
            to={to}
            total={total}
          />
        </>
      )}
    </div>
  );
}