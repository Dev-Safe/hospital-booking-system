import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || 'http://localhost:4000/api'
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('hbs_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const login = (email, password) => api.post('/auth/login', { email, password });
export const register = (payload) => api.post('/auth/register', payload);
export const listDoctors = (department) => api.get('/doctors', { params: { department } });
export const getDoctorSlots = (doctorId, date) => api.get(`/doctors/${doctorId}/slots`, { params: { date } });
export const bookAppointment = (payload) => api.post('/appointments', payload);
export const myAppointments = () => api.get('/appointments/mine');
export const cancelAppointment = (id) => api.patch(`/appointments/${id}/cancel`);

export default api;
