import api, { getAuthHeaders } from './api';

export const authService = {
  async signup(userData) {
    return api.request('/auth/signup', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
  },

  async verifyOTP(userId, otp) {
    return api.request('/auth/verify-otp', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ user_id: userId, otp })
    });
  },

  async login(login, password) {
    return api.request('/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password })
    });
  },

  async logout(token) {
    return api.request('/auth/logout', {
      method: 'POST',
      headers: getAuthHeaders(token)
    });
  }
};
