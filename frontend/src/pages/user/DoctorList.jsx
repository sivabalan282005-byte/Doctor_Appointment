// import { Link } from "react-router-dom";
// import { useEffect, useState } from "react";
// import { getDoctors } from "../../services/api";


// export default function DoctorList() {
//   const [doctors, setDoctors] = useState([]);
//   const [error, setError] = useState("");

//   useEffect(() => {
//     getDoctors().then(setDoctors).catch((err) => setError(err.message));
//   }, []);

//   return (
//     <div className="container mt-5">
//       <h3>Our Doctors</h3>
//       {error && <div className="alert alert-danger">{error}</div>}
//       <div className="row">
//         {doctors.map((d) => (
//           <div className="col-md-4 mb-3" key={d.id}>
//             <div className="card">
//               <div className="card-body">
//                 <h5>Dr. {d.User?.name}</h5>
//                 <p className="mb-1">{d.specialization} ({d.qualification})</p>
//                 <p className="mb-1">Experience: {d.experience ?? 0} years</p>
//                 <p className="mb-0">Fee: ₹{d.consultation_fee}</p>
//                 <Link className="btn btn-primary btn-sm mt-3" to={`/user/book/${d.id}`}>
//                   Book Appointment
//                 </Link> 
//               </div>
//             </div>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }


// New

import { Link } from "react-router-dom";
import { useEffect, useState } from "react";
import { getDoctors } from "../../services/api";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";
import LoadingSpinner from "../../components/LoadingSpinner";

const PAGE_SIZE = 10;

export default function DoctorList() {
  const [doctors, setDoctors] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const { page, setPage, totalPages, pageItems, from, to, total } =
    usePagination(doctors, PAGE_SIZE);

  useEffect(() => {
    getDoctors()
      .then(setDoctors)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  // jump to the top of the list when the page changes
  const changePage = (p) => {
    setPage(p);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  return (
    <div>
      <h3 className="mb-3">Our Doctors</h3>
      {error && <div className="alert alert-danger">{error}</div>}

      {loading ? (
        <LoadingSpinner />
      ) : doctors.length === 0 && !error ? (
        <div className="text-muted">No doctors available right now.</div>
      ) : (
        <>
          <div className="row">
            {pageItems.map((d) => (
              <div className="col-md-6 col-xl-4 mb-3" key={d.id}>
                <div className="card h-100 border-0 shadow-sm rounded-4">
                  <div className="card-body">
                    <h5>Dr. {d.User?.name}</h5>
                    <p className="mb-1">
                      {d.specialization} ({d.qualification})
                    </p>
                    <p className="mb-1">Experience: {d.experience ?? 0} years</p>
                    <p className="mb-0">Fee: ₹{d.consultation_fee}</p>
                    <Link className="btn btn-primary btn-sm mt-3" to={`/user/book/${d.id}`}>
                      Book Appointment
                    </Link>
                  </div>
                </div>
              </div>
            ))}
          </div>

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