// /frontend/src/api/invoiceApi.js
import api from './axiosConfig';

const invoiceApi = {
  // دریافت لیست فاکتورها
  getAllInvoices: async (params = {}) => {
    try {
      const response = await api.get('/api/invoices', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت یک فاکتور
  getInvoiceById: async (id) => {
    try {
      const response = await api.get(`/api/invoices/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ایجاد فاکتور جدید
  createInvoice: async (invoiceData) => {
    try {
      const response = await api.post('/api/invoices', invoiceData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // به‌روزرسانی فاکتور
  updateInvoice: async (id, invoiceData) => {
    try {
      const response = await api.put(`/api/invoices/${id}`, invoiceData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // حذف فاکتور
  deleteInvoice: async (id) => {
    try {
      const response = await api.delete(`/api/invoices/${id}`);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // تغییر وضعیت فاکتور
  changeInvoiceStatus: async (id, status) => {
    try {
      const response = await api.put(`/api/invoices/${id}/status`, { status });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // ثبت پرداخت فاکتور
  recordPayment: async (id, paymentData) => {
    try {
      const response = await api.post(`/api/invoices/${id}/payment`, paymentData);
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت آمار فاکتورها
  getInvoiceStats: async () => {
    try {
      const response = await api.get('/api/invoices/stats');
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت فاکتورهای یک قرارداد
  getContractInvoices: async (contractId, params = {}) => {
    try {
      const response = await api.get(`/api/contracts/${contractId}/invoices`, { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت گزارش فاکتورها
  getInvoiceReport: async (params = {}) => {
    try {
      const response = await api.get('/api/invoices/report', { params });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  },

  // دریافت یادآور فاکتورهای سررسید نزدیک
  getUpcomingDueInvoices: async (days = 7) => {
    try {
      const response = await api.get('/api/invoices/upcoming', { params: { days } });
      return response.data;
    } catch (error) {
      throw error.response?.data || error;
    }
  }
};

export default invoiceApi;