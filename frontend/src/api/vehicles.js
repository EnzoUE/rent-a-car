import api from "./axios";

export const getVehicles = () => api.get("/vehicles");
export const getVehicle = (id) => api.get(`/vehicles/${id}`);
export const getMyVehicles = () => api.get("/vehicles/my");
export const searchVehicles = (params) => api.get("/vehicles/search", { params });
export const createVehicle = (data) => api.post("/vehicles", data);
export const updateVehicle = (id, data) => api.put(`/vehicles/${id}`, data);
export const deleteVehicle = (id) => api.delete(`/vehicles/${id}`);
export const uploadVehicleImage = (formData) =>
    api.post("/vehicles/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" }
    });

export const checkDelivery = (vehicleId, address) =>
    api.get(`/vehicles/${vehicleId}/delivery-check`, { params: { address } });

export const getPickupLocations = (city) =>
    api.get("/pickup-locations", { params: { city } });

export const getPickupCities = () =>
    api.get("/pickup-locations/cities");
