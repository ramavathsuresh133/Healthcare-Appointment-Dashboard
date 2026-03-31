import api from './apiClient';

export const patientService = {
    getDashboardStats: () => api.get('/patients/dashboard'),
    getMedicalRecords: () => api.get('/patients/dashboard'),
    getPrescriptions: () => api.get('/patients/prescriptions'),
    updateProfile: (data) => api.put('/patients/profile', data),
    getOverview: () => api.get('/patients/overview'),
};
