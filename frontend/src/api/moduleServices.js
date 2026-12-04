import axiosInstance from './axiosInstance';

export const facultyService = {
  getAll: (params) => axiosInstance.get('/faculty', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/faculty', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.put(`/faculty/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/faculty/${id}`),
};

export const attendanceService = {
  getAll: (params) => axiosInstance.get('/attendance', { params }).then((r) => r.data),
  getSummary: (studentId) => axiosInstance.get(`/attendance/summary/${studentId}`).then((r) => r.data),
  mark: (payload) => axiosInstance.post('/attendance', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.patch(`/attendance/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/attendance/${id}`),
};

export const timetableService = {
  getAll: (params) => axiosInstance.get('/timetable', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/timetable', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.patch(`/timetable/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/timetable/${id}`),
};

export const feeService = {
  getAll: (params) => axiosInstance.get('/fees', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/fees', payload).then((r) => r.data),
  recordPayment: (id, payload) => axiosInstance.patch(`/fees/${id}/payment`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/fees/${id}`),
};

export const resultService = {
  getAll: (params) => axiosInstance.get('/results', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/results', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.patch(`/results/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/results/${id}`),
};

export const activityService = {
  getAll: (params) => axiosInstance.get('/activities', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/activities', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.patch(`/activities/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/activities/${id}`),
};

export const mentorService = {
  getAll: () => axiosInstance.get('/mentors').then((r) => r.data),
  getMyMentor: () => axiosInstance.get('/mentors/my-mentor').then((r) => r.data),
  announce: (id, payload) => axiosInstance.patch(`/mentors/${id}/announce`, payload).then((r) => r.data),
};

export const announcementService = {
  getAll: (params) => axiosInstance.get('/announcements', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/announcements', payload).then((r) => r.data),
  update: (id, payload) => axiosInstance.patch(`/announcements/${id}`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/announcements/${id}`),
};

export const leaveService = {
  getAll: (params) => axiosInstance.get('/leaves', { params }).then((r) => r.data),
  create: (payload) => axiosInstance.post('/leaves', payload).then((r) => r.data),
  updateStatus: (id, payload) => axiosInstance.patch(`/leaves/${id}/status`, payload).then((r) => r.data),
  remove: (id) => axiosInstance.delete(`/leaves/${id}`),
};
