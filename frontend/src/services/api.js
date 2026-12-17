const BASE_URL = "http://localhost:5000/api";

export const SERVER_URL = BASE_URL.replace("/api", "");

export async function loginUser(email, password) {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}


//FORM 
export async function registerUser(form) {
  const res = await fetch(`${BASE_URL}/auth/register/user`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(form),
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}


//DOCTOR REGISTRATION PAGE
export async function registerDoctor(formData) {
  const res = await fetch(`${BASE_URL}/auth/register/doctor`, {
    method: "POST",
    body: formData,
  });
  const data = await res.json();
  if (!res.ok) throw new Error(data.message);
  return data;
}


//React admin approval page
async function authFetch(path, options = {}) {
  const res = await fetch(`${BASE_URL}${path}`, {
    ...options,
    headers: {
      ...options.headers,
      Authorization: `Bearer ${localStorage.getItem("token")}`,
    },
  });
  if (!res.ok) {
    const data = await res.json().catch(() => ({}));
    throw new Error(data.message || "Request failed");
  }
  return res;
}


//VIEW all Doctors
export const getAdminDoctors = async () => (await authFetch("/admin/doctors")).json();

export const setApproval = (id, status) =>
  authFetch(`/admin/doctors/${id}/approval`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

export const getCertificate = async (id) =>
  (await authFetch(`/doctors/${id}/certificate`)).blob();


//Patient Get Approved Doctors
export const getDoctors = async () => (await authFetch("/doctors")).json();


//Doctord csn Creating , Viewing and deleting slots using authFetch
export const createSlots = async (data) =>
  (await authFetch("/doctors/me/slots", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const getMySlots = async () => (await authFetch("/doctors/me/slots")).json();

export const deleteSlot = (id) => authFetch(`/doctors/me/slots/${id}`, { method: "DELETE" });



///fetching doctor slots and booking selected slots
export const getDoctorSlots = async (doctorId) =>
  (await authFetch(`/doctors/${doctorId}/slots`)).json();

export const bookAppointment = async (slot_id) =>
  (await authFetch("/appointments", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ slot_id }),
  })).json();



 //Get User and Doctor Appointments
export const getMyAppointments = async () => (await authFetch("/appointments/me")).json();

export const getDoctorAppointments = async () =>
  (await authFetch("/doctors/me/appointments")).json();


//MANAGE APPOINTMENTS
export const cancelAppointment = (id) =>
  authFetch(`/appointments/${id}/cancel`, { method: "PATCH" });

export const getNextSlot = async (id) =>
  (await authFetch(`/appointments/${id}/next-slot`)).json();

export const rescheduleAppointment = (id, new_slot_id) =>
  authFetch(`/appointments/${id}/reschedule`, {
    method: "PATCH",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ new_slot_id }),
  });

export const completeAppointment = (id) =>
  authFetch(`/appointments/${id}/complete`, { method: "PATCH" });




//Manage Prescriptions
export const getPrescription = async (appointmentId) =>
  (await authFetch(`/appointments/${appointmentId}/prescription`)).json();

export const savePrescription = async (appointmentId, data, exists) =>
  (await authFetch(`/appointments/${appointmentId}/prescription`, {
    method: exists ? "PUT" : "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();



//Fetch Prescriptions
export const getMyPrescriptions = async () => (await authFetch("/prescriptions/me")).json();


//Notification API Management
export const getNotifications = async () => (await authFetch("/notifications")).json();
export const getUnreadCount = async () => (await authFetch("/notifications/unread-count")).json();
export const markNotificationRead = (id) =>
  authFetch(`/notifications/${id}/read`, { method: "PATCH" });
export const markAllNotificationsRead = () =>
  authFetch("/notifications/read-all", { method: "PATCH" });




export const getAdminSettings = async () => (await authFetch("/admin/settings")).json();

export const saveSettings = async (data) =>
  (await authFetch("/admin/settings", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  })).json();

export const uploadLogo = async (file) => {
  const body = new FormData();
  body.append("logo", file);
  return (await authFetch("/admin/settings/logo", { method: "POST", body })).json();
};


export async function getPublicSettings() {
  const res = await fetch(`${BASE_URL}/settings/public`);
  if (!res.ok) throw new Error("Could not load settings");
  return res.json();
}

export const getAdminUsers = async (role = "") =>
  (await authFetch(`/admin/users${role ? `?role=${role}` : ""}`)).json();

export const getAdminAppointments = async (status = "") =>
  (await authFetch(`/admin/appointments${status ? `?status=${status}` : ""}`)).json();