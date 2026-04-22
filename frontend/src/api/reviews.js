import api from "./axios";

export const createReview       = (data)      => api.post("/reviews", data);
export const getVehicleReviews  = (vehicleId) => api.get(`/reviews/vehicle/${vehicleId}`);
export const getAverageRating   = (vehicleId) => api.get(`/reviews/vehicle/${vehicleId}/rating`);
