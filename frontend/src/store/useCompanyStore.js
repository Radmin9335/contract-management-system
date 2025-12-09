import { create } from 'zustand';
import { companyService } from '../services/companyService';

const useCompanyStore = create((set, get) => ({
  companies: [],
  loading: false,
  error: null,
  selectedCompany: null,
  
  // دریافت تمام شرکت‌ها
  fetchCompanies: async () => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.getAll();
      set({ 
        companies: response.data || response,
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      });
    }
  },
  
  // دریافت یک شرکت
  fetchCompanyById: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.getById(id);
      set({ 
        selectedCompany: response.data || response,
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      });
    }
  },
  
  // ایجاد شرکت جدید
  createCompany: async (companyData) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.create(companyData);
      const newCompany = response.data || response;
      
      set(state => ({
        companies: [...state.companies, newCompany],
        loading: false
      }));
      
      return newCompany;
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      });
      throw error;
    }
  },
  
  // به‌روزرسانی شرکت
  updateCompany: async (id, companyData) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.update(id, companyData);
      const updatedCompany = response.data || response;
      
      set(state => ({
        companies: state.companies.map(company => 
          company.id === id ? updatedCompany : company
        ),
        selectedCompany: state.selectedCompany?.id === id ? updatedCompany : state.selectedCompany,
        loading: false
      }));
      
      return updatedCompany;
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      });
      throw error;
    }
  },
  
  // حذف شرکت
  deleteCompany: async (id) => {
    set({ loading: true, error: null });
    try {
      await companyService.delete(id);
      
      set(state => ({
        companies: state.companies.filter(company => company.id !== id),
        selectedCompany: state.selectedCompany?.id === id ? null : state.selectedCompany,
        loading: false
      }));
      
      return true;
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      });
      throw error;
    }
  },
  
  // جستجوی شرکت‌ها
  searchCompanies: async (searchTerm) => {
    set({ loading: true, error: null });
    try {
      const response = await companyService.search(searchTerm);
      set({ 
        companies: response.data || response,
        loading: false 
      });
    } catch (error) {
      set({ 
        error: error.message, 
        loading: false 
      });
    }
  },
  
  // پاک کردن خطا
  clearError: () => set({ error: null }),
  
  // پاک کردن شرکت انتخاب شده
  clearSelectedCompany: () => set({ selectedCompany: null })
}));

export default useCompanyStore;