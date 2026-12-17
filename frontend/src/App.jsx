import { Routes, Route, Navigate, Outlet } from "react-router-dom";

// ---- keep your existing import lines for these (paths may differ) ----
import TopBar from "./components/TopBar";
import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";
import RegisterDoctor from "./pages/auth/RegisterDoctor";
import Pending from "./pages/auth/Pending";
import Unauthorized from "./pages/Unauthorized";
import Doctors from "./pages/admin/Doctors";
import DoctorList from "./pages/user/DoctorList";
import Availability from "./pages/doctor/Availability";
import BookAppointment from "./pages/user/BookAppointment";
import MyAppointments from "./pages/user/MyAppointments";
import DoctorAppointments from "./pages/doctor/DoctorAppointments";
import AddPrescription from "./pages/doctor/AddPrescription";
import MyPrescriptions from "./pages/user/MyPrescriptions";
import Notifications from "./pages/Notifications";
import Settings from "./pages/admin/Settings";
import Users from "./pages/admin/Users";
import Appointments from "./pages/admin/Appointments";

// ---- new imports for Module 11 ----
import { useAuth } from "./context/AuthContext";
import RoleRoute from "./routes/RoleRoute";
import DashboardLayout from "./layouts/DashboardLayout";
import UserDashboard from "./pages/user/UserDashboard";
import DoctorDashboard from "./pages/doctor/DoctorDashboard";
import AdminDashboard from "./pages/admin/AdminDashboard";

// "/" sends each role to its own dashboard
function HomeRedirect() {
  const { user } = useAuth();
  if (!user) return <Navigate to="/login" replace />;
  return <Navigate to={`/${user.role}/dashboard`} replace />;
}

// top bar only on public pages (login, register, pending)
function PublicLayout() {
  return (
    <>
      <TopBar />
      <Outlet />
    </>
  );
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<HomeRedirect />} />

      {/* public pages */}
      <Route element={<PublicLayout />}>
        <Route path="/login" element={<Login />} />
        <Route path="/register/user" element={<Register />} />
        <Route path="/register/doctor" element={<RegisterDoctor />} />
        <Route path="/pending" element={<Pending />} />
        <Route path="/unauthorized" element={<Unauthorized />} />
      </Route>

      {/* patient */}
      <Route element={<RoleRoute roles={["user"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/user/dashboard" element={<UserDashboard />} />
          <Route path="/user/doctors" element={<DoctorList />} />
          <Route path="/user/book/:doctorId" element={<BookAppointment />} />
          <Route path="/user/appointments" element={<MyAppointments />} />
          <Route path="/user/prescriptions" element={<MyPrescriptions />} />
        </Route>
      </Route>

      {/* doctor */}
      <Route element={<RoleRoute roles={["doctor"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/doctor/dashboard" element={<DoctorDashboard />} />
          <Route path="/doctor/availability" element={<Availability />} />
          <Route path="/doctor/appointments" element={<DoctorAppointments />} />
          <Route path="/doctor/prescriptions/:appointmentId" element={<AddPrescription />} />
        </Route>
      </Route>

      {/* admin */}
      <Route element={<RoleRoute roles={["admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/doctors" element={<Doctors />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/appointments" element={<Appointments />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>
      </Route>

      {/* all logged-in roles */}
      <Route element={<RoleRoute roles={["user", "doctor", "admin"]} />}>
        <Route element={<DashboardLayout />}>
          <Route path="/notifications" element={<Notifications />} />
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
}