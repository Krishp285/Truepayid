import api, { getAuthHeaders } from './api';

export const emailService = {
  async updatePreferences(userId, preferences, token) {
    return api.request(`/users/${userId}/email-preferences`, {
      method: 'PUT',
      headers: getAuthHeaders(token),
      body: JSON.stringify(preferences)
    });
  },

  async getPreferences(userId, token) {
    return api.request(`/users/${userId}/email-preferences`, {
      headers: getAuthHeaders(token)
    });
  }
};
