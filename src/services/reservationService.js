import api from './api';

export const reservationService = {
  getAll: (params) => api.get('/reservations', { params }),
  reserve: (bookId) => api.post('/reservations', { bookId }),
  cancel: (id) => api.put(`/reservations/${id}/cancel`),
  getBookQueue: (bookId) => api.get(`/reservations/book/${bookId}`),
};
