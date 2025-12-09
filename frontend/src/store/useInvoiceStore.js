// /frontend/src/store/useInvoiceStore.js
import { create } from 'zustand';
import { invoiceApi } from '../../api'; // تغییر از '../api' به '../../api'

const useInvoiceStore = create((set, get) => ({
  invoices: [],
  stats: null,
  loading: false,
  error: null,
  
  // دریافت لیست فاکتورها
  fetchInvoices: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.getAllInvoices(params);
      const invoicesData = response.data.data || [];
      
      set({ 
        invoices: invoicesData,
        loading: false 
      });
      return invoicesData;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت فاکتورها';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  // دریافت یک فاکتور
  fetchInvoiceById: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.getInvoiceById(id);
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت فاکتور';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    } finally {
      set({ loading: false });
    }
  },
  
  // ایجاد فاکتور جدید
  createInvoice: async (invoiceData) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.createInvoice(invoiceData);
      const newInvoice = response.data;
      
      set(state => ({
        invoices: [...state.invoices, newInvoice],
        loading: false
      }));
      
      return newInvoice;
    } catch (error) {
      const errorMessage = error.message || 'خطا در ایجاد فاکتور';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  // به‌روزرسانی فاکتور
  updateInvoice: async (id, invoiceData) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.updateInvoice(id, invoiceData);
      const updatedInvoice = response.data;
      
      set(state => ({
        invoices: state.invoices.map(inv => 
          inv.id === id ? updatedInvoice : inv
        ),
        loading: false
      }));
      
      return updatedInvoice;
    } catch (error) {
      const errorMessage = error.message || 'خطا در به‌روزرسانی فاکتور';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  // حذف فاکتور
  deleteInvoice: async (id) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.deleteInvoice(id);
      
      set(state => ({
        invoices: state.invoices.filter(inv => inv.id !== id),
        loading: false
      }));
      
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در حذف فاکتور';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  // ثبت پرداخت
  recordPayment: async (id, paymentData) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.recordPayment(id, paymentData);
      const updatedInvoice = response.data;
      
      set(state => ({
        invoices: state.invoices.map(inv => 
          inv.id === id ? updatedInvoice : inv
        ),
        loading: false
      }));
      
      return updatedInvoice;
    } catch (error) {
      const errorMessage = error.message || 'خطا در ثبت پرداخت';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  // دریافت آمار
  fetchStats: async () => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.getInvoiceStats();
      set({ 
        stats: response.data,
        loading: false 
      });
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت آمار';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    }
  },
  
  // دریافت فاکتورهای یک قرارداد
  fetchContractInvoices: async (contractId, params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.getContractInvoices(contractId, params);
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت فاکتورهای قرارداد';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    } finally {
      set({ loading: false });
    }
  },
  
  // دریافت گزارش
  fetchReport: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.getInvoiceReport(params);
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت گزارش';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    } finally {
      set({ loading: false });
    }
  },
  
  // دریافت فاکتورهای سررسید نزدیک
  fetchUpcomingDueInvoices: async (days = 7) => {
    set({ loading: true, error: null });
    try {
      const response = await invoiceApi.getUpcomingDueInvoices(days);
      return response.data;
    } catch (error) {
      const errorMessage = error.message || 'خطا در دریافت فاکتورهای سررسید نزدیک';
      set({ 
        error: errorMessage,
        loading: false 
      });
      throw new Error(errorMessage);
    } finally {
      set({ loading: false });
    }
  },
  
  // پاک کردن خطا
  clearError: () => {
    set({ error: null });
  },
  
  // دریافت فاکتور بر اساس ID
  getInvoiceById: (id) => {
    return get().invoices.find(invoice => invoice.id === id);
  }
}));

export default useInvoiceStore;