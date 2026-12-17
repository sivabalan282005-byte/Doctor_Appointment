// import { useState } from "react";
// import { Outlet } from "react-router-dom";
// import Sidebar from "../components/Sidebar";
// import Header from "../components/Header";

// export default function DashboardLayout() {
//   const [open, setOpen] = useState(false);

//   return (
//     <div className="d-flex">
//       <Sidebar open={open} onClose={() => setOpen(false)} />
//       <div className="flex-grow-1 bg-light min-vh-100" style={{ minWidth: 0 }}>
//         <Header onMenu={() => setOpen(true)} />
//         <main className="p-3 p-md-4">
//           <Outlet />
//         </main>
//       </div>
//     </div>
//   );
// }


// New

import { useState } from "react";
import { Outlet } from "react-router-dom";
import Sidebar from "../components/Sidebar";
import Header from "../components/Header";

export default function DashboardLayout() {
  const [open, setOpen] = useState(false);

  return (
    <>
      <Header onMenu={() => setOpen(true)} />
      <Sidebar open={open} onClose={() => setOpen(false)} />
      <main className="app-main">
        <div className="app-content">
          <Outlet />
        </div>
      </main>
    </>
  );
}