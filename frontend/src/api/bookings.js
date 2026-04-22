import api from "./axios";

export const createBooking   = (data) => api.post("/bookings", data);
export const getMyBookings   = ()     => api.get("/bookings/my");
export const getHostBookings = ()     => api.get("/bookings/host");
export const cancelBooking   = (id)   => api.patch(`/bookings/${id}/cancel`);
export const confirmBooking = (id) => api.patch(`/bookings/${id}/confirm`);
export function closeBooking(id) {
    return api.patch(`/bookings/${id}/close`);
}

