import axios from 'axios';

const AUTH_STORAGE_KEY = 'fashion_gpt_auth';

const instance = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Inject JWT token on every request
instance.interceptors.request.use((config) => {
  try {
    const stored = localStorage.getItem(AUTH_STORAGE_KEY);
    if (stored) {
      const { token } = JSON.parse(stored) as { token: string };
      if (token) {
        config.headers = config.headers ?? {};
        config.headers['Authorization'] = `Bearer ${token}`;
      }
    }
  } catch {
    // ignore
  }
  return config;
});

instance.interceptors.response.use(
  (response) => response.data,
  (error) => {
    throw error;
  },
);

export default instance;