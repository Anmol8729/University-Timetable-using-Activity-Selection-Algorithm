import api from './api';

/**
 * Room service — CRUD operations for room management.
 */
const roomService = {
  getAll:   ()          => api.get('/rooms').then(r => r.data.data),
  getById:  (id)        => api.get(`/rooms/${id}`).then(r => r.data.data),
  create:   (data)      => api.post('/rooms', data).then(r => r.data.data),
  update:   (id, data)  => api.put(`/rooms/${id}`, data).then(r => r.data.data),
  delete:   (id)        => api.delete(`/rooms/${id}`).then(r => r.data),
};

export default roomService;
