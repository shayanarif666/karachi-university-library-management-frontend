import api from './api';

export const fineService = {
  getAll: (params) => api.get('/fines', { params }),
  getOne: (id) => api.get(`/fines/${id}`),
  getSummary: () => api.get('/fines/summary'),
  markPaid: (id) => api.put(`/fines/${id}/pay`),
};
