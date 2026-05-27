import api from './api';

/**
 * Faculty service — CRUD operations for faculty management.
 */
const facultyService = {
  getAll:    ()          => api.get('/faculty').then(r => r.data.data),
  getById:   (id)        => api.get(`/faculty/${id}`).then(r => r.data.data),
  create:    (data)      => api.post('/faculty', data).then(r => r.data.data),
  update:    (id, data)  => api.put(`/faculty/${id}`, data).then(r => r.data.data),
  delete:    (id)        => api.delete(`/faculty/${id}`).then(r => r.data),
};

export default facultyService;
