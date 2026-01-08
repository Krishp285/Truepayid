import api, { getAuthHeaders } from './api';

export const transactionService = {
  async createTransaction(data, token) {
    return api.request('/transactions/create', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data)
    });
  },

  async getHistory(userId, role, filters, token) {
    const params = new URLSearchParams({ role, ...filters });
    return api.request(`/transactions/history/${userId}?${params}`, {
      headers: getAuthHeaders(token)
    });
  },

  async getTransactionDetails(transactionId, token) {
    return api.request(`/transactions/details/${transactionId}`, {
      headers: getAuthHeaders(token)
    });
  },

  async denyToken(tokenValue, userId, token) {
    return api.request('/transactions/deny-token', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify({ token: tokenValue, user_id: userId })
    });
  }
};
