import api from './api';

export const issueService = {
  getAll: (params) => api.get('/issues', { params }),
  getOne: (id) => api.get(`/issues/${id}`),
  getOverdue: () => api.get('/issues/overdue'),
  request: (bookId) => api.post('/issues', { bookId }),
  approve: (id) => api.put(`/issues/${id}/approve`),
  reject: (id, notes) => api.put(`/issues/${id}/reject`, { notes }),
  return: (id) => api.put(`/issues/${id}/return`),
};
