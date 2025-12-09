// /frontend/src/api/companyApi.js
import api from './axiosConfig';

const companyApi = {
  // دریافت لیست شرکت‌ها
  getAllCompanies: async (params = {}) => {
    try {
      const response = await api.get('/api/companies', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت یک شرکت
  getCompanyById: async (id) => {
    try {
      const response = await api.get(`/api/companies/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ایجاد شرکت جدید
  createCompany: async (companyData) => {
    try {
      const response = await api.post('/api/companies', companyData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // به‌روزرسانی شرکت
  updateCompany: async (id, companyData) => {
    try {
      const response = await api.put(`/api/companies/${id}`, companyData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // حذف شرکت
  deleteCompany: async (id) => {
    try {
      const response = await api.delete(`/api/companies/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت آمار شرکت‌ها
  getCompanyStats: async () => {
    try {
      const response = await api.get('/api/companies/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // جستجوی سریع شرکت‌ها
  searchCompanies: async (query) => {
    try {
      const response = await api.get('/api/companies/search', { params: { query } });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

export default companyApi;