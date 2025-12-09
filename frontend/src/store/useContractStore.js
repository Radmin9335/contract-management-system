// src/store/useContractStore.js
import { create } from 'zustand';
import { contractApi } from '../../api/index.js';

const useContractStore = create((set, get) => ({
  contracts: [],
  stats: null,
  loading: false,
  error: null,
  
  fetchContracts: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await contractApi.getAllContracts(params);
      // توجه: response.data ساختار {success, data, pagination} دارد
      const contractsData = response.data.data || [];
      
      set({ 
        contracts: contractsData, // فقط آرایه قراردادها را ذخیره می‌کنیم
        loading: false 
      });
      
      return contractsData;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت قراردادها';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  fetchStats: async () => {
    set({ loading: true, error: null });
    try {
      const response = await contractApi.getContractStats();
      // احتمالاً stats هم ساختار مشابهی دارد
      const statsData = response.data.data || response.data;
      
      set({ 
        stats: statsData,
        loading: false 
      });
      
      return statsData;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت آمار';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  createContract: async (contractData) => {
    set({ loading: true, error: null });
    try {
      const response = await contractApi.createContract(contractData);
      // توجه: response.data احتمالاً ساختار {success, data} دارد
      const newContract = response.data.data || response.data;
      
      set(state => ({
        contracts: [...state.contracts, newContract],
        loading: false
      }));
      
      return newContract;
    } catch (error) {
      const errorMessage = error.message || 'خطا در ایجاد قرارداد';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  updateContract: async (id, contractData) => {
    set({ loading: true, error: null });
    try {
      const response = await contractApi.updateContract(id, contractData);
      // توجه: response.data احتمالاً ساختار {success, data} دارد
      const updatedContract = response.data.data || response.data;
      
      set(state => ({
        contracts: state.contracts.map(contract => 
          contract.id === id ? updatedContract : contract
        ),
        loading: false
      }));
      
      return updatedContract;
    } catch (error) {
      const errorMessage = error.message || 'خطا در به‌روزرسانی قرارداد';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  deleteContract: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await contractApi.deleteContract(id);
      
      set(state => ({
        contracts: state.contracts.filter(contract => contract.id !== id),
        loading: false
      }));
      
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در حذف قرارداد';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  clearError: () => {
    set({ error: null });
  }
}));

export default useContractStore;