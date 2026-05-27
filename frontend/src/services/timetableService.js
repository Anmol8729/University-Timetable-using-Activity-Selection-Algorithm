import api from './api';

/**
 * Timetable service — generation and retrieval of timetable data.
 */
const timetableService = {
  generate:         (params)  => api.post('/timetable/generate', params).then(r => r.data.data),
  getAll:           ()        => api.get('/timetable').then(r => r.data.data),
  getBySemester:    (sem)     => api.get(`/timetable/semester/${sem}`).then(r => r.data.data),
  getByDepartment:  (dept)    => api.get(`/timetable/department/${dept}`).then(r => r.data.data),
  getStats:         ()        => api.get('/timetable/stats').then(r => r.data.data),
};

export default timetableService;
