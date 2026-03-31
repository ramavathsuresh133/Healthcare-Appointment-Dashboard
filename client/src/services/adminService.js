import api from './apiClient';

export const adminService = {
    getDashboardStats: () => api.get('/admin/stats'),
    getAllUsers: () => api.get('/admin/users'),
    verifyDoctor: (id) => api.put(`/admin/doctors/${id}/verify`),
    rejectDoctor: (id) => api.put(`/admin/doctors/${id}/reject`),
    suspendUser: (id) => api.put(`/admin/users/${id}/suspend`),
    unsuspendUser: (id) => api.put(`/admin/users/${id}/unsuspend`),
    getAppointmentAnalytics: () => api.get('/admin/analytics/appointments'),
    getRevenueAnalytics: () => api.get('/admin/analytics/revenue'),
    deleteUser: (id) => api.delete(`/admin/users/${id}`),
};
