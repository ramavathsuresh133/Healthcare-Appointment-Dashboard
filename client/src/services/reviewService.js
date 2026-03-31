import api from './apiClient';

export const reviewService = {
  submitReview: (data) => api.post('/reviews', data),
  getDoctorReviews: (doctorId) =>
    api.get(`/reviews/doctor/${doctorId}`),
  getMyReviews: () => api.get('/reviews/my-reviews'),
  updateReview: (id, data) => api.put(`/reviews/${id}`, data),
  deleteReview: (id) => api.delete(`/reviews/${id}`),
};
