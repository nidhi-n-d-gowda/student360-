import axiosInstance from './axiosInstance';

export const getAllStudents = async (params = {}) => {
  const { data } = await axiosInstance.get('/students', { params });
  return data;
};

export const getStudentById = async (id) => {
  const { data } = await axiosInstance.get(`/students/${id}`);
  return data;
};

export const createStudent = async (payload) => {
  const { data } = await axiosInstance.post('/students', payload);
  return data;
};

export const updateStudent = async (id, payload) => {
  const { data } = await axiosInstance.put(`/students/${id}`, payload);
  return data;
};

export const patchStudent = async (id, payload) => {
  const { data } = await axiosInstance.patch(`/students/${id}`, payload);
  return data;
};

export const deleteStudent = async (id) => {
  await axiosInstance.delete(`/students/${id}`);
  return true;
};
