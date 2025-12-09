import axios from 'axios';

// ایجاد instance از axios
const api = axios.create({
  baseURL: 'http://localhost:5000/api', // آدرس backend
  timeout: 10000, // 10 ثانیه timeout
  headers: {
    'Content-Type': 'application/json',
    'Accept': 'application/json'
  }
});

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // می‌توانید token یا headerهای دیگر را اینجا اضافه کنید
    console.log(`📤 Request: ${config.method?.toUpperCase()} ${config.url}`);
    return config;
  },
  (error) => {
    console.error('❌ Request error:', error);
    return Promise.reject(error);
  }
);

// Response interceptor
api.interceptors.response.use(
  (response) => {
    console.log(`📥 Response: ${response.status} ${response.config.url}`);
    return response.data; // فقط data را برگردان
  },
  (error) => {
    console.error('❌ Response error:', error.response?.status, error.message);
    
    if (error.response) {
      // خطای سرور
      console.error('📌 Error data:', error.response.data);
      
      if (error.response.status === 401) {
        // unauthorized - می‌توانید به صفحه login هدایت کنید
        console.log('🔒 نیاز به ورود مجدد');
      } else if (error.response.status === 404) {
        console.log('🔍 منبع یافت نشد');
      } else if (error.response.status === 500) {
        console.log('💥 خطای سرور');
      }
    } else if (error.request) {
      // درخواست ارسال شد اما پاسخ نرسید
      console.error('🌐 Network error - No response received');
    } else {
      // خطا در تنظیم درخواست
      console.error('⚙️ Setup error:', error.message);
    }
    
    return Promise.reject(error);
  }
);

// توابع کمکی برای API calls
export const apiService = {
  // تست اتصال به backend
  testConnection: () => api.get('/test-db'),
  
  // توابع CRUD برای شرکت‌ها
  getCompanies: (params) => api.get('/companies', { params }),
  getCompany: (id) => api.get(`/companies/${id}`),
  createCompany: (data) => api.post('/companies', data),
  updateCompany: (id, data) => api.put(`/companies/${id}`, data),
  deleteCompany: (id) => api.delete(`/companies/${id}`),
  
  // توابع CRUD برای قراردادها
  getContracts: (params) => api.get('/contracts', { params }),
  getContract: (id) => api.get(`/contracts/${id}`),
  createContract: (data) => api.post('/contracts', data),
  updateContract: (id, data) => api.put(`/contracts/${id}`, data),
  deleteContract: (id) => api.delete(`/contracts/${id}`),
  getContractStats: () => api.get('/contracts/stats'),
  
  // توابع CRUD برای فاکتورها
  getInvoices: (params) => api.get('/invoices', { params }),
  getInvoice: (id) => api.get(`/invoices/${id}`),
  createInvoice: (data) => api.post('/invoices', data),
  updateInvoice: (id, data) => api.put(`/invoices/${id}`, data),
  deleteInvoice: (id) => api.delete(`/invoices/${id}`),
  
  // توابع CRUD برای محصولات
  getProducts: (params) => api.get('/products', { params }),
  getProduct: (id) => api.get(`/products/${id}`),
  createProduct: (data) => api.post('/products', data),
  updateProduct: (id, data) => api.put(`/products/${id}`, data),
  deleteProduct: (id) => api.delete(`/products/${id}`)
};

// export پیش‌فرض
export default api;