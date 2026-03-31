import api from './apiClient';

export const prescriptionService = {
  createPrescription: (data) => api.post('/prescriptions', data),
  getPrescriptions: (filters = {}) =>
    api.get('/prescriptions', { params: filters }),
  getMyPrescriptions: () => api.get('/prescriptions/me'),
  getPrescriptionById: (id) => api.get(`/prescriptions/${id}`),
  updatePrescription: (id, data) => api.put(`/prescriptions/${id}`, data),
  downloadPDF: (id) => api.get(`/prescriptions/${id}/pdf`, { responseType: 'blob' }),
};
