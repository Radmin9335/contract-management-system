// /frontend/src/api/axiosConfig.js
import axios from 'axios';

// ایجاد نمونه axios
const api = axios.create({
  baseURL: 'http://localhost:5000', // آدرس بک‌اند
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json',
  }
});

// اضافه کردن توکن احراز هویت به درخواست‌ها
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('token');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// مدیریت پاسخ‌ها
api.interceptors.response.use(
  (response) => {
    return response;
  },
  (error) => {
    // مدیریت خطاهای 401 (غیرمجاز)
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    
    // مدیریت خطاهای دیگر
    if (error.response?.data?.message) {
      error.message = error.response.data.message;
    }
    
    return Promise.reject(error);
  }
);

export default api;