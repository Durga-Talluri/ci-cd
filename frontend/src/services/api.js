import axios from 'axios';

const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Add token to requests if available
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Handle 401 errors (unauthorized)
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, clear it
      localStorage.removeItem('token');
      // Optionally redirect to login or refresh page
    }
    return Promise.reject(error);
  }
);

// Manual audit
export const runManualAudit = async (url, email) => {
  const response = await api.post('/audits/manual-audit', { url, email });
  return response.data;
};

// Projects
export const createProject = async (name, url) => {
  const response = await api.post('/projects', { name, url });
  return response.data;
};

export const getAllProjects = async () => {
  const response = await api.get('/projects');
  return response.data;
};

export const getProject = async (id) => {
  const response = await api.get(`/projects/${id}`);
  return response.data;
};

export const getProjectAudits = async (id) => {
  const response = await api.get(`/projects/${id}/audits`);
  return response.data;
};

export const runProjectAudit = async (id) => {
  const response = await api.post(`/projects/${id}/audits`);
  return response.data;
};

export const compareProjects = async (ids) => {
  const response = await api.get('/projects/comparison/compare', {
    params: { ids: ids.join(',') }
  });
  return response.data;
};

// Schedules
export const createSchedule = async (projectId, cronExpression, enabled) => {
  const response = await api.post('/schedules', { projectId, cronExpression, enabled });
  return response.data;
};

export const getSchedule = async (projectId) => {
  const response = await api.get(`/schedules/${projectId}`);
  return response.data;
};

export const updateSchedule = async (projectId, cronExpression, enabled) => {
  const response = await api.put(`/schedules/${projectId}`, { cronExpression, enabled });
  return response.data;
};

export const deleteSchedule = async (projectId) => {
  const response = await api.delete(`/schedules/${projectId}`);
  return response.data;
};

export const getScheduleStatus = async (projectId) => {
  const response = await api.get(`/schedules/${projectId}/status`);
  return response.data;
};

// Authentication
export const login = async (email, password) => {
  const response = await api.post('/auth/login', { email, password });
  return response.data;
};

export const signup = async (name, email, password) => {
  const response = await api.post('/auth/signup', { name, email, password });
  return response.data;
};

export const logout = async () => {
  const response = await api.post('/auth/logout');
  return response.data;
};

export const getCurrentUser = async () => {
  const response = await api.get('/auth/me');
  return response.data;
};

export default api;

