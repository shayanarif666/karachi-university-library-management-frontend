import api from './api';

export const reviewService = {
  getRecent: (limit = 6) => api.get('/reviews/recent', { params: { limit } }),
  getByBook: (bookId, params) => api.get(`/reviews/book/${bookId}`, { params }),
  add: (data) => api.post('/reviews', data),
  update: (id, data) => api.put(`/reviews/${id}`, data),
  delete: (id) => api.delete(`/reviews/${id}`),
};
