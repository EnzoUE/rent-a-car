import api from "./axios";

export const createCheckoutSession = (bookingId) =>
    api.post(`/payments/checkout/${bookingId}`);

export const getPaymentStatus = (bookingId) =>
    api.get(`/payments/status/${bookingId}`);
