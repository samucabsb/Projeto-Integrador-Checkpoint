import axios from 'axios';

export const api = axios.create({
  baseURL: 'http://localhost:3333',
});

// Request Interceptor to add Authorization Header
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('checkpoint_access_token');
    if (token && config.headers) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor for Refresh Token Logic
api.interceptors.response.use(
  (response) => {
    return response;
  },
  async (error) => {
    const originalRequest = error.config;

    // Se o erro foi 401 (Unauthorized) e ainda não tentamos fazer o refresh
    if (error.response?.status === 401 && !originalRequest._retry) {
      originalRequest._retry = true;

      try {
        const refreshToken = localStorage.getItem('checkpoint_refresh_token');
        
        if (!refreshToken) {
          throw new Error('No refresh token available');
        }

        // Tenta renovar o token
        const response = await axios.post('http://localhost:3333/auth/refresh', {
          refreshToken,
        });

        const newAccessToken = response.data.data.accessToken;
        
        // Salva o novo token
        localStorage.setItem('checkpoint_access_token', newAccessToken);

        // Atualiza o header da requisição original e refaz
        originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
        return api(originalRequest);
        
      } catch (refreshError) {
        // Se falhar o refresh, faz logout
        localStorage.removeItem('checkpoint_access_token');
        localStorage.removeItem('checkpoint_refresh_token');
        window.location.href = '/login';
        return Promise.reject(refreshError);
      }
    }

    return Promise.reject(error);
  }
);
