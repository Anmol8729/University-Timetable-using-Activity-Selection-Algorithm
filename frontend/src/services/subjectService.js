import api from './api';

/**
 * Subject service — CRUD operations for subject management.
 */
const subjectService = {
  getAll:           ()          => api.get('/subjects').then(r => r.data.data),
  getById:          (id)        => api.get(`/subjects/${id}`).then(r => r.data.data),
  getBySemester:    (sem)       => api.get(`/subjects/semester/${sem}`).then(r => r.data.data),
  getByDepartment:  (dept)      => api.get(`/subjects/department/${dept}`).then(r => r.data.data),
  create:           (data)      => api.post('/subjects', data).then(r => r.data.data),
  update:           (id, data)  => api.put(`/subjects/${id}`, data).then(r => r.data.data),
  delete:           (id)        => api.delete(`/subjects/${id}`).then(r => r.data),
};

export default subjectService;
