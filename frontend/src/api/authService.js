import axiosInstance from './axiosInstance';

export const loginUser = async (credentials) => {
  const { data } = await axiosInstance.post('/auth/login', credentials);
  return data;
};

export const registerUser = async (payload) => {
  const { data } = await axiosInstance.post('/auth/register', payload);
  return data;
};

export const logoutUser = async () => {
  const { data } = await axiosInstance.post('/auth/logout');
  return data;
};

export const getCurrentUser = async () => {
  const { data } = await axiosInstance.get('/auth/me');
  return data;
};
