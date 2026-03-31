import api from './apiClient';

export const paymentService = {
  createPaymentIntent: (data) => api.post('/payments/payment-intent', data),
  confirmPayment: (data) => api.post('/payments/confirm', data),
  getPaymentHistory: () => api.get('/payments/history'),
  refundPayment: (paymentId, reason) =>
    api.post(`/payments/${paymentId}/refund`, { reason }),
};
