
import axios from 'axios';

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || 'http://localhost:5000/api',
});

const mutationListeners = new Set();

export function onApiMutation(listener) {
  mutationListeners.add(listener);
  return () => mutationListeners.delete(listener);
}

// Automatically attach the correct login token
api.interceptors.request.use((config) => {
  const adminToken = localStorage.getItem('adminToken');
  const customerToken = localStorage.getItem('customerToken');

  // Select token according to the request type
  let token;

  if (config.authType === 'customer') {
    token = customerToken;
  } else if (config.authType === 'admin') {
    token = adminToken;
  } else {
    token = adminToken || customerToken;
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  // Remove custom property before sending request
  delete config.authType;

  return config;
});

api.interceptors.response.use((response) => {
  const method = (response.config?.method || 'get').toLowerCase();
  if (method !== 'get' && method !== 'head') {
    const url = response.config?.url || '';
    mutationListeners.forEach((listener) => listener(url));
  }
  return response;
});

export default api;
