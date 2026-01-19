import axios from 'axios';

const BASE_URL = 'https://pm4e1y0uu4w9i0-6000.proxy.runpod.net/api';

// Create axios instance with interceptors
const api = axios.create({
  baseURL: BASE_URL,
  timeout: 10000,
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('adminToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('adminToken');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

export const adminAPI = {
  // Authentication
  async login(username: string, password: string) {
    try {
      const response = await api.post('/admin/login', { username, password });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Login failed');
    }
  },

  async getProfile() {
    try {
      const response = await api.get('/admin/profile');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get profile');
    }
  },

  // Dashboard
  async getDashboardStats() {
    try {
      const response = await api.get('/admin/stats');
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get dashboard stats');
    }
  },

  // User Management
  async getUsers(params: {
    page?: number;
    limit?: number;
    search?: string;
    kycStatus?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}) {
    try {
      const response = await api.get('/admin/users', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get users');
    }
  },

  async getUserById(userId: string) {
    try {
      const response = await api.get(`/admin/users/${userId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get user details');
    }
  },

  async updateUserStatus(userId: string, isActive: boolean, reason?: string) {
    try {
      const response = await api.put(`/admin/users/${userId}/status`, {
        isActive,
        reason
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update user status');
    }
  },

  // KYC Management
  async getKYCSubmissions(params: {
    page?: number;
    limit?: number;
    status?: string;
    sortBy?: string;
    sortOrder?: string;
  } = {}) {
    try {
      const response = await api.get('/admin/kyc', { params });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get KYC submissions');
    }
  },

  async getKYCById(kycId: string) {
    try {
      const response = await api.get(`/admin/kyc/${kycId}`);
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to get KYC details');
    }
  },

  async updateKYCStatus(kycId: string, status: 'approved' | 'rejected', notes?: string) {
    try {
      const response = await api.put(`/admin/kyc/${kycId}/status`, {
        status,
        notes
      });
      return response.data;
    } catch (error: any) {
      throw new Error(error.response?.data?.error || 'Failed to update KYC status');
    }
  }
};
