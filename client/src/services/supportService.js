import api from './apiClient';

export const supportService = {
    createTicket: (data) => api.post('/support/tickets', data),
    getMyTickets: () => api.get('/support/my-tickets'),
};
