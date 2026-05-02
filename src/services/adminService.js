import api from './api';

export const adminService = {
  getDashboard: () => api.get('/admin/dashboard'),
  getUsers: (params) => api.get('/admin/users', { params }),
  toggleUserStatus: (id) => api.put(`/admin/users/${id}/toggle-status`),
  updateUserRole: (id, role) => api.put(`/admin/users/${id}/role`, { role }),
  getLogs: (params) => api.get('/admin/logs', { params }),

  // Review moderation
  getReviews: (params) => api.get('/admin/reviews', { params }),
  approveReview: (id, approve) => api.put(`/admin/reviews/${id}/approve`, { approve }),
  deleteReview: (id) => api.delete(`/admin/reviews/${id}`),
};
