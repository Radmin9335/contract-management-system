import { apiService } from './api';

export const companyService = {
  // دریافت تمام شرکت‌ها
  getAll: async () => {
    try {
      const response = await apiService.getCompanies();
      return response;
    } catch (error) {
      console.error('Error fetching companies:', error);
      throw error;
    }
  },
  
  // دریافت یک شرکت
  getById: async (id) => {
    try {
      const response = await apiService.getCompany(id);
      return response;
    } catch (error) {
      console.error(`Error fetching company ${id}:`, error);
      throw error;
    }
  },
  
  // جستجوی شرکت‌ها
  search: async (searchTerm) => {
    try {
      const response = await apiService.getCompanies({ search: searchTerm });
      return response;
    } catch (error) {
      console.error('Error searching companies:', error);
      throw error;
    }
  },
  
  // ایجاد شرکت جدید
  create: async (companyData) => {
    try {
      const response = await apiService.createCompany(companyData);
      return response;
    } catch (error) {
      console.error('Error creating company:', error);
      throw error;
    }
  },
  
  // به‌روزرسانی شرکت
  update: async (id, companyData) => {
    try {
      const response = await apiService.updateCompany(id, companyData);
      return response;
    } catch (error) {
      console.error(`Error updating company ${id}:`, error);
      throw error;
    }
  },
  
  // حذف شرکت
  delete: async (id) => {
    try {
      const response = await apiService.deleteCompany(id);
      return response;
    } catch (error) {
      console.error(`Error deleting company ${id}:`, error);
      throw error;
    }
  }
};