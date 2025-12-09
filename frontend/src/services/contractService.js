import { apiService } from './api';

export const contractService = {
  // دریافت تمام قراردادها
  getAll: async (params = {}) => {
    try {
      const response = await apiService.getContracts(params);
      return response;
    } catch (error) {
      console.error('Error fetching contracts:', error);
      throw error;
    }
  },
  
  // دریافت آمار قراردادها
  getStats: async () => {
    try {
      const response = await apiService.getContractStats();
      return response;
    } catch (error) {
      console.error('Error fetching contract stats:', error);
      throw error;
    }
  },
  
  // جستجوی قراردادها
  search: async (filters) => {
    try {
      const response = await apiService.getContracts(filters);
      return response;
    } catch (error) {
      console.error('Error searching contracts:', error);
      throw error;
    }
  },
  
  // ایجاد قرارداد جدید
  create: async (contractData) => {
    try {
      const response = await apiService.createContract(contractData);
      return response;
    } catch (error) {
      console.error('Error creating contract:', error);
      throw error;
    }
  },
  
  // به‌روزرسانی قرارداد
  update: async (id, contractData) => {
    try {
      const response = await apiService.updateContract(id, contractData);
      return response;
    } catch (error) {
      console.error(`Error updating contract ${id}:`, error);
      throw error;
    }
  }
};