// API client — BTP Pilote
// Gère auth, tenant, erreurs réseau

import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL ?? 'http://localhost:8000/api',
  headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
  timeout: 15_000,
});

api.interceptors.request.use(config => {
  const token = localStorage.getItem('auth_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

api.interceptors.response.use(
  res => res,
  err => {
    if (err.response?.status === 401) {
      localStorage.removeItem('auth_token');
      window.location.href = '/login';
    }
    return Promise.reject(err);
  }
);

// Auth
export const authApi = {
  login:  (email: string, password: string) =>
    api.post('/auth/login', { email, password }).then(r => r.data),
  logout: () => api.post('/auth/logout'),
  me:     () => api.get('/auth/me').then(r => r.data),
};

// Journals
export const journalApi = {
  today:  (chantierId: string) =>
    api.get(`/chantiers/${chantierId}/journals/today`).then(r => r.data),
  open:   (chantierId: string, data?: object) =>
    api.post(`/chantiers/${chantierId}/journals/open`, data).then(r => r.data),
  show:   (journalId: string) =>
    api.get(`/journals/${journalId}`).then(r => r.data),
  close:  (journalId: string, data: object) =>
    api.post(`/journals/${journalId}/close`, data).then(r => r.data),
};

// Attendance
export const attendanceApi = {
  list:   (journalId: string) =>
    api.get(`/journals/${journalId}/attendance`).then(r => r.data),
  create: (journalId: string, data: object) =>
    api.post(`/journals/${journalId}/attendance`, data).then(r => r.data),
};

// Photos
export const photoApi = {
  list:   (journalId: string) =>
    api.get(`/journals/${journalId}/photos`).then(r => r.data),
  upload: (journalId: string, formData: FormData) =>
    api.post(`/journals/${journalId}/photos`, formData, {
      headers: { 'Content-Type': 'multipart/form-data' },
    }).then(r => r.data),
};

// Incidents
export const incidentApi = {
  list:   (journalId: string) =>
    api.get(`/journals/${journalId}/incidents`).then(r => r.data),
  create: (journalId: string, data: object) =>
    api.post(`/journals/${journalId}/incidents`, data).then(r => r.data),
  update: (incidentId: string, data: object) =>
    api.patch(`/incidents/${incidentId}`, data).then(r => r.data),
};

// Matériaux
export const materialApi = {
  list:   (journalId: string) =>
    api.get(`/journals/${journalId}/materials`).then(r => r.data),
  create: (journalId: string, data: object) =>
    api.post(`/journals/${journalId}/materials`, data).then(r => r.data),
};

// Milestones
export const milestoneApi = {
  create: (journalId: string, data: object) =>
    api.post(`/journals/${journalId}/milestones`, data).then(r => r.data),
};

// Reports
export const reportApi = {
  get:      (journalId: string) =>
    api.get(`/journals/${journalId}/report`).then(r => r.data),
  download: (journalId: string) =>
    `${api.defaults.baseURL}/journals/${journalId}/report/pdf`,
};

export default api;
