import api from './apiClient';

export const userService = {
  getProfile: () => api.get('/users/profile'),
  updateProfile: (data) => api.put('/users/profile', data),
  uploadAvatar: (file) => {
    const formData = new FormData();
    formData.append('avatar', file);
    return api.post('/users/avatar', formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    });
  },
  getWalletBalance: () => api.get('/users/wallet/balance'),
  addWalletFunds: (amount) => api.post('/users/wallet/add', { amount }),
  updatePatientProfile: (data) => api.put('/patients/profile', data),
  changePassword: (data) => api.put('/users/change-password', data),
};
