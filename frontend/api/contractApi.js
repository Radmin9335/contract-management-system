// /frontend/src/api/contractApi.js
import api from './axiosConfig';

const contractApi = {
  // دریافت لیست قراردادها
  getAllContracts: async (params = {}) => {
    try {
      const response = await api.get('/api/contracts', { params });
      return response; // باید response کامل برگردانیم
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت یک قرارداد
  getContractById: async (id) => {
    try {
      const response = await api.get(`/api/contracts/${id}`);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ایجاد قرارداد جدید
  createContract: async (contractData) => {
    try {
      const response = await api.post('/api/contracts', contractData);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // به‌روزرسانی قرارداد
  updateContract: async (id, contractData) => {
    try {
      const response = await api.put(`/api/contracts/${id}`, contractData);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // حذف قرارداد
  deleteContract: async (id) => {
    try {
      const response = await api.delete(`/api/contracts/${id}`);
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // تغییر وضعیت قرارداد
  changeContractStatus: async (id, status) => {
    try {
      const response = await api.put(`/api/contracts/${id}/status`, { status });
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت آمار قراردادها
  getContractStats: async () => {
    try {
      const response = await api.get('/api/contracts/stats');
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت قراردادهای یک شرکت
  getCompanyContracts: async (companyId, params = {}) => {
    try {
      const response = await api.get(`/api/companies/${companyId}/contracts`, { params });
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // جستجوی سریع قراردادها
  searchContracts: async (query) => {
    try {
      const response = await api.get('/api/contracts/search', { params: { query } });
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت گزارش قراردادها
  getContractReport: async (params = {}) => {
    try {
      const response = await api.get('/api/contracts/report', { params });
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // صادرات به Excel
  exportExcel: async (params = {}) => {
    try {
      const response = await api.get('/api/contracts/export', { 
        params,
        responseType: 'blob'
      });
      return response;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

// export default داریم
export default contractApi;