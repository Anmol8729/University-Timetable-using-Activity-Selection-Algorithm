import api from './api';

/**
 * Authentication service — handles login API calls.
 */
const authService = {
  login: async (username, password) => {
    const response = await api.post('/auth/login', { username, password });
    return response.data.data; // Returns { token, username, role }
  },
};

export default authService;
