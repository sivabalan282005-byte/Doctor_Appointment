// import { useEffect, useState } from "react";
// import { getAdminUsers } from "../../services/api";


// // View All Users
// export default function Users() {
//   const [users, setUsers] = useState([]);
//   const [role, setRole] = useState("");
//   const [error, setError] = useState("");

//   useEffect(() => {
//     setError("");
//     getAdminUsers(role).then(setUsers).catch((err) => setError(err.message));
//   }, [role]);

//   return (
//     <div className="container mt-5">
//       <div className="d-flex justify-content-between align-items-center mb-3">
//         <h3 className="mb-0">Users</h3>
//         <select className="form-select w-auto" value={role}
//           onChange={(e) => setRole(e.target.value)}>
//           <option value="">All roles</option>
//           <option value="user">Patients</option>
//           <option value="doctor">Doctors</option>
//           <option value="admin">Admins</option>
//         </select>
//       </div>

//       {error && <div className="alert alert-danger">{error}</div>}
//       <table className="table">
//         <thead>
//           <tr><th>ID</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th></tr>
//         </thead>
//         <tbody>
//           {users.map((u) => (
//             <tr key={u.id}>
//               <td>{u.id}</td>
//               <td>{u.name}</td>
//               <td>{u.email}</td>
//               <td>{u.phone}</td>
//               <td>{u.role}</td>
//               <td>{u.is_active ? "Active" : "Disabled"}</td>
//             </tr>
//           ))}
//           {users.length === 0 && <tr><td colSpan={6}>No users found</td></tr>}
//         </tbody>
//       </table>
//     </div>
//   );
// }

// New

import { useEffect, useState } from "react";
import { getAdminUsers } from "../../services/api";
import usePagination from "../../hooks/usePagination";
import Pagination from "../../components/Pagination";

export default function Users() {
  const [users, setUsers] = useState([]);
  const [role, setRole] = useState("");
  const [error, setError] = useState("");

  const pagination = usePagination(users, 10);

  useEffect(() => {
    let active = true;

    setError("");

    getAdminUsers(role)
      .then((data) => {
        if (active) setUsers(data);
      })
      .catch((err) => {
        if (active) setError(err.message);
      });

    return () => {
      active = false;
    };
  }, [role]);

  function handleRoleChange(e) {
    setRole(e.target.value);
    pagination.setPage(1);
    setUsers([]);
  }

  return (
    <div className="container mt-5">
      <div className="d-flex justify-content-between align-items-center mb-3">
        <h3 className="mb-0">Users</h3>

        <select
          className="form-select w-auto"
          value={role}
          onChange={handleRoleChange}
        >
          <option value="">All roles</option>
          <option value="user">Patients</option>
          <option value="doctor">Doctors</option>
          <option value="admin">Admins</option>
        </select>
      </div>

      {error && <div className="alert alert-danger">{error}</div>}

      <table className="table">
        <thead>
          <tr>
            <th>ID</th>
            <th>Name</th>
            <th>Email</th>
            <th>Phone</th>
            <th>Role</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {pagination.pageItems.map((u) => (
            <tr key={u.id}>
              <td>{u.id}</td>
              <td>{u.name}</td>
              <td>{u.email}</td>
              <td>{u.phone}</td>
              <td>{u.role}</td>
              <td>{u.is_active ? "Active" : "Disabled"}</td>
            </tr>
          ))}

          {users.length === 0 && (
            <tr>
              <td colSpan={6}>No users found</td>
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