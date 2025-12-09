// /frontend/src/api/productApi.js
import api from './axiosConfig';

const productApi = {
  // دریافت لیست محصولات
  getAllProducts: async (params = {}) => {
    try {
      console.log('📤 درخواست دریافت محصولات...');
      const response = await api.get('/api/products', { params }); // ✅ تغییر به /api/products
      console.log('✅ پاسخ دریافت شد:', response.data);
      
      // تبدیل ساختار برای frontend
      if (response.data.success && response.data.data) {
        // اگر data یک آرایه است (لیست محصولات)
        if (Array.isArray(response.data.data)) {
          response.data.data = response.data.data.map(product => ({
            id: product.id,
            name: product.product_name || product.name,
            code: product.product_code || product.code,
            category: product.category,
            unit_price: product.unit_price,
            description: product.description,
            status: product.status,
            created_at: product.created_at,
            // فیلدهای پیش‌فرض برای compatibility
            is_active: (product.status === 'فعال' || product.status === 'active'),
            unit: 'عدد',
            stock_quantity: 0,
            is_service: false
          }));
        }
        // اگر data یک آبجکت است (یک محصول)
        else if (typeof response.data.data === 'object') {
          const product = response.data.data;
          response.data.data = {
            id: product.id,
            name: product.product_name || product.name,
            code: product.product_code || product.code,
            category: product.category,
            unit_price: product.unit_price,
            description: product.description,
            status: product.status,
            created_at: product.created_at,
            is_active: (product.status === 'فعال' || product.status === 'active'),
            unit: 'عدد',
            stock_quantity: 0,
            is_service: false
          };
        }
      }
      
      return response.data;
    } catch (error) {
      console.error('❌ خطا در getAllProducts:', error);
      throw error.response?.data || error;
    }
  },

  // دریافت یک محصول
  getProductById: async (id) => {
    try {
      const response = await api.get(`/api/products/${id}`); // ✅ تغییر به /api/products/
      
      // تبدیل ساختار
      if (response.data.success && response.data.data) {
        const product = response.data.data;
        response.data.data = {
          id: product.id,
          name: product.product_name || product.name,
          code: product.product_code || product.code,
          category: product.category,
          unit_price: product.unit_price,
          description: product.description,
          status: product.status,
          created_at: product.created_at,
          is_active: (product.status === 'فعال' || product.status === 'active'),
          unit: 'عدد',
          stock_quantity: 0,
          is_service: false
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در getProductById:', error);
      throw error.response?.data || error;
    }
  },

  // ایجاد محصول جدید
  createProduct: async (productData) => {
    try {
      // تبدیل ساختار frontend به backend
      const backendProductData = {
        product_name: productData.name,
        product_code: productData.code,
        category: productData.category,
        unit_price: productData.unit_price,
        description: productData.description,
        status: productData.is_active ? 'فعال' : 'غیرفعال'
      };
      
      console.log('📤 ارسال محصول جدید:', backendProductData);
      const response = await api.post('/api/products', backendProductData); // ✅ تغییر به /api/products
      
      // تبدیل پاسخ برای frontend
      if (response.data.success && response.data.data) {
        const product = response.data.data;
        response.data.data = {
          id: product.id,
          name: product.product_name,
          code: product.product_code,
          category: product.category,
          unit_price: product.unit_price,
          description: product.description,
          status: product.status,
          created_at: product.created_at,
          is_active: (product.status === 'فعال'),
          unit: 'عدد',
          stock_quantity: 0,
          is_service: false
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در createProduct:', error);
      throw error.response?.data || error;
    }
  },

  // به‌روزرسانی محصول
  updateProduct: async (id, productData) => {
    try {
      // تبدیل ساختار frontend به backend
      const backendProductData = {
        product_name: productData.name,
        product_code: productData.code,
        category: productData.category,
        unit_price: productData.unit_price,
        description: productData.description,
        status: productData.is_active ? 'فعال' : 'غیرفعال'
      };
      
      const response = await api.put(`/api/products/${id}`, backendProductData); // ✅ تغییر به /api/products/
      
      // تبدیل پاسخ برای frontend
      if (response.data.success && response.data.data) {
        const product = response.data.data;
        response.data.data = {
          id: product.id,
          name: product.product_name,
          code: product.product_code,
          category: product.category,
          unit_price: product.unit_price,
          description: product.description,
          status: product.status,
          created_at: product.created_at,
          is_active: (product.status === 'فعال'),
          unit: 'عدد',
          stock_quantity: 0,
          is_service: false
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در updateProduct:', error);
      throw error.response?.data || error;
    }
  },

  // حذف محصول
  deleteProduct: async (id) => {
    try {
      const response = await api.delete(`/api/products/${id}`); // ✅ تغییر به /api/products/
      return response.data;
    } catch (error) {
      console.error('خطا در deleteProduct:', error);
      throw error.response?.data || error;
    }
  },

  // تغییر وضعیت محصول (براساس status جدید)
  changeProductStatus: async (id, is_active) => {
    try {
      const status = is_active ? 'فعال' : 'غیرفعال';
      const response = await api.put(`/api/products/${id}`, { status }); // ✅ تغییر به /api/products/
      
      // تبدیل پاسخ برای frontend
      if (response.data.success && response.data.data) {
        const product = response.data.data;
        response.data.data = {
          ...product,
          is_active: (product.status === 'فعال')
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در changeProductStatus:', error);
      throw error.response?.data || error;
    }
  },

  // دریافت آمار محصولات
  getProductStats: async () => {
    try {
      console.log('📊 درخواست آمار محصولات...');
      const response = await api.get('/api/products/stats'); // ✅ تغییر به /api/products/stats
      console.log('✅ پاسخ آمار:', response.data);
      return response.data;
    } catch (error) {
      console.error('خطا در getProductStats:', error);
      
      // داده‌های پیش‌فرض
      return {
        success: true,
        data: {
          totals: {
            all: 0,
            active: 0,
            inactive: 0
          },
          by_category: [],
          recent: []
        }
      };
    }
  },

  // جستجوی سریع محصولات - فعلا غیرفعال چون backend ندارد
  searchProducts: async (query, params = {}) => {
    try {
      // از endpoint اصلی با پارامتر search استفاده می‌کنیم
      const response = await api.get('/api/products', { 
        params: { search: query, ...params } 
      });
      
      // تبدیل ساختار
      if (response.data.success && response.data.data) {
        response.data.data = response.data.data.map(product => ({
          id: product.id,
          name: product.product_name || product.name,
          code: product.product_code || product.code,
          category: product.category,
          unit_price: product.unit_price,
          description: product.description,
          is_active: (product.status === 'فعال'),
          unit: 'عدد',
          stock_quantity: 0,
          is_service: false
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در searchProducts:', error);
      throw error.response?.data || error;
    }
  },

  // دریافت محصولات بر اساس دسته‌بندی - فعلا غیرفعال
  getProductsByCategory: async (category, params = {}) => {
    try {
      // از endpoint اصلی با فیلتر استفاده می‌کنیم
      const response = await api.get('/api/products', { 
        params: { category: category, ...params } 
      });
      
      // تبدیل ساختار
      if (response.data.success && response.data.data) {
        response.data.data = response.data.data.map(product => ({
          id: product.id,
          name: product.product_name || product.name,
          code: product.product_code || product.code,
          unit_price: product.unit_price,
          description: product.description,
          is_active: true,
          unit: 'عدد'
        }));
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در getProductsByCategory:', error);
      throw error.response?.data || error;
    }
  },

  // دریافت محصولات برای کشویی
  getProductsForDropdown: async (params = {}) => {
    try {
      const response = await api.get('/api/products', params); // ✅ تغییر به /api/products
      
      if (response.data.success && response.data.data) {
        const formattedProducts = response.data.data.map(product => ({
          value: product.id,
          label: `${product.product_name || product.name} (${product.product_code || product.code || 'بدون کد'}) - ${product.unit_price ? product.unit_price.toLocaleString('fa-IR') : 0} تومان`,
          data: {
            id: product.id,
            name: product.product_name || product.name,
            code: product.product_code || product.code,
            unit_price: product.unit_price,
            category: product.category
          }
        }));
        
        return {
          success: true,
          data: formattedProducts
        };
      }
      
      return response.data;
    } catch (error) {
      console.error('خطا در getProductsForDropdown:', error);
      throw error.response?.data || error;
    }
  },

  // تست اتصال به API محصولات
  testConnection: async () => {
    try {
      const response = await api.get('/api/products'); // ✅ تغییر به /api/products
      return {
        success: true,
        message: 'اتصال به API محصولات برقرار است',
        data: response.data
      };
    } catch (error) {
      console.error('خطا در testConnection:', error);
      return {
        success: false,
        message: 'اتصال به API محصولات برقرار نیست',
        error: error.response?.data || error.message
      };
    }
  },

  // تست endpointهای خاص
  testEndpoints: async () => {
    const results = {};
    
    try {
      // تست endpoint اصلی
      const mainResponse = await api.get('/api/products');
      results.main = {
        success: mainResponse.data.success,
        message: 'Endpoint اصلی کار می‌کند'
      };
    } catch (error) {
      results.main = {
        success: false,
        message: 'Endpoint اصلی کار نمی‌کند',
        error: error.message
      };
    }
    
    try {
      // تست endpoint آمار
      const statsResponse = await api.get('/api/products/stats');
      results.stats = {
        success: statsResponse.data.success,
        message: 'Endpoint آمار کار می‌کند'
      };
    } catch (error) {
      results.stats = {
        success: false,
        message: 'Endpoint آمار کار نمی‌کند',
        error: error.message
      };
    }
    
    return {
      success: results.main.success && results.stats.success,
      message: 'نتایج تست endpointها',
      results
    };
  }
};

export default productApi;