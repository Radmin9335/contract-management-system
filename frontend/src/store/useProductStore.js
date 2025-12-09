// /frontend/src/store/useProductStore.js
import { create } from 'zustand';
import productApi from '../../api/productApi'; // مسیر را بر اساس ساختار پروژه اصلاح کنید

const useProductStore = create((set, get) => ({
  products: [],
  stats: null,
  loading: false,
  error: null,
  
  fetchProducts: async (params = {}) => {
    set({ loading: true, error: null });
    try {
      console.log('🔄 دریافت محصولات از API...');
      const response = await productApi.getAllProducts(params);
      
      if (response.success) {
        console.log(`✅ ${response.data?.length || 0} محصول دریافت شد`);
        set({ 
          products: response.data || [],
          loading: false 
        });
      } else {
        console.error('❌ خطا از API:', response.message);
        set({ 
          error: response.message || 'خطا در دریافت محصولات',
          loading: false 
        });
      }
      return response;
    } catch (error) {
      console.error('❌ خطا در fetchProducts:', error);
      const errorMessage = error.message || 'خطا در دریافت محصولات';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  fetchStats: async () => {
    set({ loading: true, error: null });
    try {
      console.log('📊 دریافت آمار محصولات...');
      const response = await productApi.getProductStats();
      
      if (response.success) {
        console.log('✅ آمار دریافت شد');
        set({ 
          stats: response.data,
          loading: false 
        });
      } else {
        console.warn('⚠️ پاسخ آمار:', response.message);
        set({ 
          stats: response.data || {
            totals: { all: 0, active: 0, inactive: 0 }
          },
          loading: false 
        });
      }
      return response;
    } catch (error) {
      console.error('❌ خطا در fetchStats:', error);
      set({ 
        stats: { totals: { all: 0, active: 0, inactive: 0 } },
        error: 'آمار پیش‌فرض بارگذاری شد',
        loading: false 
      });
      return {
        success: true,
        data: { totals: { all: 0, active: 0, inactive: 0 } }
      };
    }
  },

  createProduct: async (productData) => {
    set({ loading: true, error: null });
    try {
      console.log('➕ ایجاد محصول جدید:', productData);
      const response = await productApi.createProduct(productData);
      
      if (response.success) {
        console.log('✅ محصول ایجاد شد:', response.data);
        // محصول جدید به لیست اضافه کن
        set(state => ({
          products: [response.data, ...state.products],
          loading: false
        }));
      } else {
        set({ 
          error: response.message || 'خطا در ایجاد محصول',
          loading: false 
        });
      }
      return response;
    } catch (error) {
      const errorMessage = error.message || 'خطا در ایجاد محصول';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  updateProduct: async (id, productData) => {
    set({ loading: true, error: null });
    try {
      console.log('✏️ به‌روزرسانی محصول:', id, productData);
      const response = await productApi.updateProduct(id, productData);
      
      if (response.success) {
        console.log('✅ محصول به‌روزرسانی شد');
        // محصول را در لیست به‌روز کن
        set(state => ({
          products: state.products.map(product => 
            product.id === id ? response.data : product
          ),
          loading: false
        }));
      } else {
        set({ 
          error: response.message || 'خطا در به‌روزرسانی محصول',
          loading: false 
        });
      }
      return response;
    } catch (error) {
      const errorMessage = error.message || 'خطا در به‌روزرسانی محصول';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  deleteProduct: async (id) => {
    set({ loading: true, error: null });
    try {
      console.log('🗑️ حذف محصول:', id);
      const response = await productApi.deleteProduct(id);
      
      if (response.success) {
        console.log('✅ محصول حذف شد');
        // محصول را از لیست حذف کن
        set(state => ({
          products: state.products.filter(product => product.id !== id),
          loading: false
        }));
      } else {
        set({ 
          error: response.message || 'خطا در حذف محصول',
          loading: false 
        });
      }
      return response;
    } catch (error) {
      const errorMessage = error.message || 'خطا در حذف محصول';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  changeProductStatus: async (id, is_active) => {
    set({ loading: true, error: null });
    try {
      const response = await productApi.changeProductStatus(id, is_active);
      
      if (response.success) {
        // وضعیت محصول را به‌روز کن
        set(state => ({
          products: state.products.map(product => 
            product.id === id ? { ...product, is_active } : product
          ),
          loading: false
        }));
      } else {
        set({ 
          error: response.message || 'خطا در تغییر وضعیت',
          loading: false 
        });
      }
      return response;
    } catch (error) {
      const errorMessage = error.message || 'خطا در تغییر وضعیت';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  searchProducts: async (query) => {
    set({ loading: true, error: null });
    try {
      const response = await productApi.searchProducts(query);
      
      if (response.success) {
        set({ 
          products: response.data || [],
          loading: false 
        });
      } else {
        set({ 
          error: response.message || 'خطا در جستجوی محصولات',
          loading: false 
        });
      }
      return response;
    } catch (error) {
      const errorMessage = error.message || 'خطا در جستجوی محصولات';
      set({ error: errorMessage, loading: false });
      throw error;
    }
  },

  clearError: () => set({ error: null }),

  // تست اتصال
  testConnection: async () => {
    try {
      const result = await productApi.testConnection();
      console.log('🔗 تست اتصال:', result);
      return result;
    } catch (error) {
      console.error('❌ خطا در تست اتصال:', error);
      return {
        success: false,
        message: 'خطا در تست اتصال',
        error: error.message
      };
    }
  }
}));

export default useProductStore;