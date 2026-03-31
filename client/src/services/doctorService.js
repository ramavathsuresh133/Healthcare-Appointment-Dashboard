import api from './apiClient';

export const doctorService = {
  getAllDoctors: (filters = {}) =>
    api.get('/doctors', { params: filters }),
  getDoctorById: (id) => api.get(`/doctors/${id}`),
  getDoctorProfile: () => api.get('/doctors/profile'),
  updateDoctorProfile: (data) => api.put('/doctors/profile', data),
  getAvailableSlots: (doctorId) =>
    api.get(`/doctors/${doctorId}/slots`),
  updateSlots: (availableSlots) =>
    api.put('/doctors/slots', { availableSlots }),
  getDoctorStats: () => api.get('/doctors/stats'),
  getDoctorEarnings: (params = {}) => api.get('/doctors/earnings', { params }),
  getDoctorPatients: (params = {}) => api.get('/doctors/patients', { params }),
  getPatientHistory: (id) => api.get(`/doctors/patients/${id}/history`),
  getDoctorInsights: () => api.get('/doctors/insights'),
  getPendingTasks: () => api.get('/doctors/pending-tasks'),
  addPatientRecord: (data) => api.post('/doctors/add-record', data),
  uploadAvatar: (avatar) => api.post('/doctors/avatar', { avatar }),
  requestWithdrawal: (data) => api.post('/doctors/withdraw', data),
  getEarningsStatement: () => api.get('/doctors/statement'),
};
