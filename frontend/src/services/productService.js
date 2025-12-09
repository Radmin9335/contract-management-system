import { apiService } from './api';

export const productService = {
  // دریافت تمام محصولات
  getAll: async () => {
    try {
      const response = await apiService.getProducts();
      return response;
    } catch (error) {
      console.error('Error fetching products:', error);
      throw error;
    }
  },
  
  // دریافت یک محصول
  getById: async (id) => {
    try {
      const response = await apiService.getProduct(id);
      return response;
    } catch (error) {
      console.error(`Error fetching product ${id}:`, error);
      throw error;
    }
  },
  
  // جستجوی محصولات
  search: async (searchTerm) => {
    try {
      const response = await apiService.getProducts({ search: searchTerm });
      return response;
    } catch (error) {
      console.error('Error searching products:', error);
      throw error;
    }
  },
  
  // ایجاد محصول جدید
  create: async (productData) => {
    try {
      const response = await apiService.createProduct(productData);
      return response;
    } catch (error) {
      console.error('Error creating product:', error);
      throw error;
    }
  }
};