import api, { getAuthHeaders } from './api';

export const riskService = {
  async searchUPI(upiId, token) {
    return api.request('/transactions/search-upi', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify({ upi_id: upiId })
    });
  },

  async reportFraud(data, token) {
    return api.request('/fraud/report', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(data)
    });
  },

  async getFraudReports(userId, token) {
    return api.request(`/fraud/reports/${userId}`, {
      headers: getAuthHeaders(token)
    });
  }
};
