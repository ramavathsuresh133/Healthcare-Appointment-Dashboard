import api from './apiClient';

export const appointmentService = {
  bookAppointment: (data) => api.post('/appointments', data),
  getAppointments: (filters = {}) =>
    api.get('/appointments', { params: filters }),
  getAppointmentById: (id) => api.get(`/appointments/${id}`),
  updateAppointmentStatus: (id, status) =>
    api.put(`/appointments/${id}`, { status }),
  cancelAppointment: (id, reason) =>
    api.put(`/appointments/${id}`, { status: 'cancelled', cancellationReason: reason }),
  rescheduleAppointment: (id, newDate, newTime) =>
    api.put(`/appointments/${id}`, { date: newDate, time: newTime }),
  getUpcomingAppointments: () =>
    api.get('/appointments?status=confirmed&upcoming=true'),
  getAppointmentHistory: () =>
    api.get('/appointments?completed=true'),
  getAvailableSlots: (doctorId, date) =>
    api.get(`/appointments/doctor/${doctorId}/slots`, { params: { date } }),
};
