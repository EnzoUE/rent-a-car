import api from "./axios";

export const getStats         = ()   => api.get("/admin/stats");
export const getAdminUsers    = ()   => api.get("/admin/users");
export const getAdminVehicles = ()   => api.get("/admin/vehicles");
export const getAdminBookings = ()   => api.get("/admin/bookings");
export const deleteUser       = (id) => api.delete(`/admin/users/${id}`);
export const deleteVehicle    = (id) => api.delete(`/admin/vehicles/${id}`);
