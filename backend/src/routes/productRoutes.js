// /backend/src/routes/productRoutes.js
const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const authMiddleware = require('../middleware/auth');

// ========================
// PUBLIC ROUTES
// ========================

/**
 * @route   GET /api/products
 * @desc    دریافت لیست محصولات
 * @access  عمومی
 */
router.get('/', productController.getAllProducts);

/**
 * @route   GET /api/products/search
 * @desc    جستجوی محصولات
 * @access  عمومی
 */
router.get('/search', productController.searchProducts);

/**
 * @route   GET /api/products/stats
 * @desc    دریافت آمار کامل محصولات
 * @access  عمومی
 */
router.get('/stats', productController.getProductStats);

/**
 * @route   GET /api/products/stats/simple
 * @desc    دریافت آمار ساده محصولات (برای دیباگ)
 * @access  عمومی
 */
router.get('/stats/simple', productController.getSimpleStats);

/**
 * @route   GET /api/products/:id
 * @desc    دریافت یک محصول
 * @access  عمومی
 */
router.get('/:id', productController.getProductById);

/**
 * @route   GET /api/products/category/:category
 * @desc    دریافت محصولات بر اساس دسته
 * @access  عمومی
 */
router.get('/category/:category', productController.getProductsByCategory);

/**
 * @route   GET /api/products/dropdown
 * @desc    دریافت محصولات برای dropdown
 * @access  عمومی
 */
router.get('/dropdown', productController.getProductsForDropdown);

// ========================
// PROTECTED ROUTES
// ========================

/**
 * @route   POST /api/products
 * @desc    ایجاد محصول جدید
 * @access  خصوصی
 */
router.post(
  '/',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  productController.createProduct
);

/**
 * @route   PUT /api/products/:id
 * @desc    به‌روزرسانی محصول
 * @access  خصوصی
 */
router.put(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  productController.updateProduct
);

/**
 * @route   DELETE /api/products/:id
 * @desc    حذف محصول
 * @access  خصوصی
 */
router.delete(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  productController.deleteProduct
);

/**
 * @route   PATCH /api/products/:id/status
 * @desc    تغییر وضعیت محصول
 * @access  خصوصی
 */
router.patch(
  '/:id/status',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  productController.changeProductStatus
);

/**
 * @route   PATCH /api/products/:id/stock
 * @desc    به‌روزرسانی موجودی محصول
 * @access  خصوصی
 */
router.patch(
  '/:id/stock',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  productController.updateProductStock
);

module.exports = router;