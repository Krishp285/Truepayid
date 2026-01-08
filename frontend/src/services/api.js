const API_BASE = 'http://127.0.0.1:8000/api';

export const getAuthHeaders = (token) => {
  const headers = {
    'Content-Type': 'application/json'
  };
  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }
  return headers;
};

export const handleApiError = async (response) => {
  if (!response.ok) {
    try {
      const error = await response.json();
      // Extract the most user-friendly error message
      const message = error.detail || error.message || `Request failed with status ${response.status}`;
      throw new Error(message);
    } catch (jsonError) {
      // If JSON parsing fails, return a generic error
      if (jsonError instanceof Error && jsonError.message) {
        throw jsonError;
      }
      throw new Error(`Request failed with status ${response.status}`);
    }
  }
  return response.json();
};

const api = {
  BASE_URL: API_BASE,
  
  async request(endpoint, options = {}) {
    try {
      const response = await fetch(`${API_BASE}${endpoint}`, options);
      return handleApiError(response);
    } catch (error) {
      // Handle network errors
      if (error.message.includes('Failed to fetch') || error.message.includes('NetworkError')) {
        throw new Error('Cannot connect to server. Please ensure the backend is running on http://localhost:8000');
      }
      throw error;
    }
  },

  async searchUPI(upiId, token) {
    return this.request(`/users/search/${encodeURIComponent(upiId)}`, {
      method: 'GET',
      headers: getAuthHeaders(token)
    });
  },

  async createTransaction(transactionData, token) {
    return this.request('/transactions/create', {
      method: 'POST',
      headers: getAuthHeaders(token),
      body: JSON.stringify(transactionData)
    });
  },

  async getHistory(userId, role, filters, token) {
    const params = new URLSearchParams();
    if (filters.status) params.append('status', filters.status);
    if (filters.risk_level) params.append('risk_level', filters.risk_level);
    
    return this.request(`/transactions/history/${role}/${userId}?${params.toString()}`, {
      method: 'GET',
      headers: getAuthHeaders(token)
    });
  },

  async denyToken(tokenValue, userId, authToken) {
    return this.request('/transactions/deny-token', {
      method: 'POST',
      headers: getAuthHeaders(authToken),
      body: JSON.stringify({ token: tokenValue, user_id: userId })
    });
  }
};

export default api;
export { api };
