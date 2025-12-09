// /backend/src/controllers/productController.js
const Product = require('../models/Product');
const { Op } = require('sequelize');

// تعریف AppError داخلی
class AppError extends Error {
  constructor(message, status = 500, name = 'AppError') {
    super(message);
    this.status = status;
    this.name = name;
  }
}

const productController = {
  /**
   * دریافت لیست محصولات/خدمات - نسخه سازگار با دیتابیس
   */
  getAllProducts: async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        category = '',
        status = '',
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;

      // ایجاد شرطهای جستجو
      const whereConditions = {};

      if (search) {
        whereConditions[Op.or] = [
          { product_name: { [Op.like]: `%${search}%` } },  // تغییر از name به product_name
          { product_code: { [Op.like]: `%${search}%` } },  // تغییر از code به product_code
          { description: { [Op.like]: `%${search}%` } }
        ];
      }

      if (category) {
        whereConditions.category = category;
      }

      if (status) {
        whereConditions.status = status;
      }

      // دریافت محصولات
      const { count, rows: products } = await Product.findAndCountAll({
        where: whereConditions,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sortBy, sortOrder.toUpperCase()]]
      });

      res.json({
        success: true,
        data: products,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('خطا در دریافت محصولات:', error);
      next(error);
    }
  },

  /**
   * دریافت یک محصول
   */
  getProductById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const product = await Product.findByPk(id);

      if (!product) {
        throw new AppError('محصول مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      res.json({
        success: true,
        data: product
      });
    } catch (error) {
      console.error('خطا در دریافت محصول:', error);
      next(error);
    }
  },

  /**
   * ایجاد محصول جدید
   */
  createProduct: async (req, res, next) => {
    try {
      const productData = req.body;

      // بررسی عدم تکراری بودن کد محصول (اگر وجود دارد)
      if (productData.product_code) {
        const existingProduct = await Product.findOne({
          where: { product_code: productData.product_code }
        });

        if (existingProduct) {
          throw new AppError('کد محصول تکراری است', 409);
        }
      }

      // ایجاد محصول
      const product = await Product.create({
        ...productData,
        created_by: req.user?.id || 1
      });

      res.status(201).json({
        success: true,
        message: 'محصول با موفقیت ایجاد شد',
        data: product
      });
    } catch (error) {
      console.error('خطا در ایجاد محصول:', error);
      next(error);
    }
  },

  /**
   * به‌روزرسانی محصول
   */
  updateProduct: async (req, res, next) => {
    try {
      const { id } = req.params;
      const productData = req.body;

      const product = await Product.findByPk(id);
      if (!product) {
        throw new AppError('محصول مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی عدم تکراری بودن کد محصول (اگر وجود دارد)
      if (productData.product_code && productData.product_code !== product.product_code) {
        const existingProduct = await Product.findOne({
          where: {
            product_code: productData.product_code,
            id: { [Op.ne]: id }
          }
        });

        if (existingProduct) {
          throw new AppError('کد محصول تکراری است', 409);
        }
      }

      // به‌روزرسانی محصول
      await product.update({
        ...productData,
        updated_by: req.user?.id || 1
      });

      res.json({
        success: true,
        message: 'محصول با موفقیت به‌روزرسانی شد',
        data: product
      });
    } catch (error) {
      console.error('خطا در به‌روزرسانی محصول:', error);
      next(error);
    }
  },

  /**
   * حذف محصول
   */
  deleteProduct: async (req, res, next) => {
    try {
      const { id } = req.params;

      const product = await Product.findByPk(id);
      if (!product) {
        throw new AppError('محصول مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // به جای حذف، status را تغییر دهید یا is_active را false کنید
      await product.update({
        status: 'غیرفعال',
        updated_by: req.user?.id || 1
      });

      res.json({
        success: true,
        message: 'محصول با موفقیت غیرفعال شد'
      });
    } catch (error) {
      console.error('خطا در حذف محصول:', error);
      next(error);
    }
  },

  /**
   * تغییر وضعیت محصول
   */
  changeProductStatus: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      if (!status || typeof status !== 'string') {
        throw new AppError('مقدار وضعیت نامعتبر است', 400, 'ValidationError');
      }

      const product = await Product.findByPk(id);
      if (!product) {
        throw new AppError('محصول مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      await product.update({ status });

      res.json({
        success: true,
        message: `وضعیت محصول به "${status}" تغییر کرد`,
        data: product
      });
    } catch (error) {
      console.error('خطا در تغییر وضعیت محصول:', error);
      next(error);
    }
  },

  /**
   * دریافت آمار محصولات - نسخه سازگار
   */
  getProductStats: async (req, res, next) => {
    try {
      console.log('📊 در حال دریافت آمار محصولات...');
      
      // 1. تعداد کل محصولات
      const totalProducts = await Product.count();
      
      // 2. تعداد محصولات بر اساس status
      const statusCounts = await Product.findAll({
        attributes: [
          'status',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count']
        ],
        group: ['status'],
        raw: true
      });
      
      // 3. آمار بر اساس دسته‌بندی
      const categoryStats = await Product.findAll({
        attributes: [
          'category',
          [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
          [sequelize.fn('SUM', sequelize.col('unit_price')), 'total_value']
        ],
        group: ['category'],
        raw: true
      });
      
      // 4. محصولات اخیر
      const recentProducts = await Product.findAll({
        order: [['created_at', 'DESC']],
        limit: 5
      });
      
      // 5. قیمت متوسط
      const avgPriceResult = await Product.findOne({
        attributes: [
          [sequelize.fn('AVG', sequelize.col('unit_price')), 'avg_price']
        ],
        raw: true
      });
      
      // ساختار پاسخ
      const response = {
        success: true,
        data: {
          totals: {
            all: totalProducts,
            by_status: statusCounts || []
          },
          by_category: categoryStats.map(item => ({
            category: item.category || 'بدون دسته',
            count: parseInt(item.count) || 0,
            total_value: parseFloat(item.total_value) || 0
          })),
          recent: recentProducts.map(p => ({
            id: p.id,
            product_name: p.product_name,
            product_code: p.product_code,
            category: p.category,
            unit_price: p.unit_price,
            status: p.status,
            created_at: p.created_at
          })),
          average_price: avgPriceResult ? parseFloat(avgPriceResult.avg_price) : 0
        },
        meta: {
          generated_at: new Date().toISOString(),
          timezone: 'Asia/Tehran'
        }
      };
      
      console.log('✅ آمار محصولات دریافت شد');
      
      res.json(response);
      
    } catch (error) {
      console.error('❌ خطای اصلی در دریافت آمار محصولات:', error);
      
      // در صورت خطا، داده‌های پیش‌فرض برگردانید
      res.status(200).json({
        success: true,
        message: 'آمار با مقادیر پیش‌فرض برگشت داده شد',
        data: {
          totals: { 
            all: 0,
            by_status: []
          },
          by_category: [],
          recent: [],
          average_price: 0
        }
      });
    }
  },

  /**
   * جستجوی سریع محصولات
   */
  searchProducts: async (req, res, next) => {
    try {
      const { query, category = '' } = req.query;

      if (!query || query.length < 2) {
        return res.json({
          success: true,
          data: []
        });
      }

      const whereConditions = {
        [Op.or]: [
          { product_name: { [Op.like]: `%${query}%` } },
          { product_code: { [Op.like]: `%${query}%` } }
        ]
      };

      if (category) {
        whereConditions.category = category;
      }

      const products = await Product.findAll({
        where: whereConditions,
        attributes: ['id', 'product_name', 'product_code', 'category', 'unit_price', 'description'],
        limit: 10
      });

      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('خطا در جستجوی محصولات:', error);
      next(error);
    }
  },

  /**
   * دریافت محصولات بر اساس دسته‌بندی
   */
  getProductsByCategory: async (req, res, next) => {
    try {
      const { category } = req.params;

      const products = await Product.findAll({
        where: { category },
        attributes: ['id', 'product_name', 'product_code', 'unit_price', 'description'],
        order: [['product_name', 'ASC']]
      });

      res.json({
        success: true,
        data: products
      });
    } catch (error) {
      console.error('خطا در دریافت محصولات بر اساس دسته:', error);
      next(error);
    }
  },

  /**
   * دریافت محصولات برای کشویی
   */
  getProductsForDropdown: async (req, res, next) => {
    try {
      const { category = '' } = req.query;

      const whereConditions = {};

      if (category) {
        whereConditions.category = category;
      }

      const products = await Product.findAll({
        where: whereConditions,
        attributes: ['id', 'product_name', 'product_code', 'unit_price', 'category'],
        order: [['product_name', 'ASC']]
      });

      const formattedProducts = products.map(product => ({
        value: product.id,
        label: `${product.product_name} ${product.product_code ? `(${product.product_code})` : ''} - ${product.unit_price ? product.unit_price.toLocaleString('fa-IR') : 0} تومان`,
        data: product
      }));

      res.json({
        success: true,
        data: formattedProducts
      });
    } catch (error) {
      console.error('خطا در دریافت محصولات برای کشویی:', error);
      next(error);
    }
  },

  /**
   * تست ساده آمار
   */
  getSimpleStats: async (req, res, next) => {
    try {
      const total = await Product.count();
      const active = await Product.count({ 
        where: { 
          [Op.or]: [
            { status: 'فعال' },
            { status: 'active' },
            { status: 'Active' }
          ]
        } 
      });
      
      res.json({
        success: true,
        data: {
          total_products: total,
          active_products: active,
          message: 'این یک تست ساده است'
        }
      });
    } catch (error) {
      console.error('خطا در تست آمار:', error);
      next(error);
    }
  }
};

module.exports = productController;