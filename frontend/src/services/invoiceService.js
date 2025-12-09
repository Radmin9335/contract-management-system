import { apiService } from './api';

export const invoiceService = {
  // دریافت تمام فاکتورها
  getAll: async (params = {}) => {
    try {
      const response = await apiService.getInvoices(params);
      return response;
    } catch (error) {
      console.error('Error fetching invoices:', error);
      throw error;
    }
  },
  
  // دریافت یک فاکتور
  getById: async (id) => {
    try {
      const response = await apiService.getInvoice(id);
      return response;
    } catch (error) {
      console.error(`Error fetching invoice ${id}:`, error);
      throw error;
    }
  },
  
  // جستجوی فاکتورها
  search: async (filters) => {
    try {
      const response = await apiService.getInvoices(filters);
      return response;
    } catch (error) {
      console.error('Error searching invoices:', error);
      throw error;
    }
  },
  
  // ایجاد فاکتور جدید
  create: async (invoiceData) => {
    try {
      const response = await apiService.createInvoice(invoiceData);
      return response;
    } catch (error) {
      console.error('Error creating invoice:', error);
      throw error;
    }
  },
  
  // به‌روزرسانی فاکتور
  update: async (id, invoiceData) => {
    try {
      const response = await apiService.updateInvoice(id, invoiceData);
      return response;
    } catch (error) {
      console.error(`Error updating invoice ${id}:`, error);
      throw error;
    }
  }
};