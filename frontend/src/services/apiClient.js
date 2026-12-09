import axios from 'axios';

const API_URL = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export const TOKEN_KEY = 'admin_token';

const apiClient = axios.create({ baseURL: API_URL, timeout: 20000 });

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn the API's { message } payload into a plain Error the UI can display
apiClient.interceptors.response.use(
  (res) => res,
  (error) => {
    const message =
      error.response?.data?.message ||
      (error.code === 'ECONNABORTED' ? 'The request took too long. Try again.' : null) ||
      (error.request ? 'Cannot reach the server. Check your connection and try again.' : error.message);
    const wrapped = new Error(message);
    wrapped.status = error.response?.status;
    return Promise.reject(wrapped);
  }
);

// Turns "/uploads/..." into a full URL on the API host
const API_ORIGIN = API_URL.replace(/\/api\/?$/, '');
export const assetUrl = (path) => {
  if (!path) return '';
  return /^https?:\/\//.test(path) ? path : `${API_ORIGIN}${path}`;
};

export default apiClient;
