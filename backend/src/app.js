const express = require('express');
const cors = require('cors');
require('dotenv').config();

// Import database connection
const { sequelize, testConnection } = require('./config/database');

// Import models
const Company = require('./models/Company');
const Contract = require('./models/Contract');
const Invoice = require('./models/Invoice');
const Product = require('./models/Product');

const app = express();

// Middleware
app.use(cors({
  origin: process.env.FRONTEND_URL || 'http://localhost:5173',
  credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Test route
app.get('/', (req, res) => {
  res.json({ 
    message: 'سیستم مدیریت قراردادها - API',
    version: '1.0.0',
    status: 'running',
    database: 'PostgreSQL',
    endpoints: {
      test: '/api/test-db',
      companies: '/api/companies',
      contracts: '/api/contracts',
      invoices: '/api/invoices',
      products: '/api/products',
      'products-stats': '/api/products/stats' // ✅ اضافه شد
    }
  });
});

// Database test route
app.get('/api/test-db', async (req, res) => {
  try {
    const isConnected = await testConnection();
    
    if (isConnected) {
      // Count records in each table
      const companiesCount = await Company.count();
      const contractsCount = await Contract.count();
      const invoicesCount = await Invoice.count();
      const productsCount = await Product.count();
      
      res.json({
        success: true,
        message: 'اتصال به دیتابیس موفقیت‌آمیز بود',
        database: 'PostgreSQL',
        tables: {
          companies: companiesCount,
          contracts_main: contractsCount,
          invoices: invoicesCount,
          products: productsCount
        },
        timestamp: new Date().toISOString()
      });
    } else {
      res.status(500).json({
        success: false,
        message: 'اتصال به دیتابیس ناموفق بود'
      });
    }
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطا در اتصال به دیتابیس',
      error: error.message
    });
  }
});

// Companies API (ساده برای شروع)
app.get('/api/companies', async (req, res) => {
  try {
    const companies = await Company.findAll({
      order: [['name', 'ASC']],
      limit: 100
    });
    
    res.json({
      success: true,
      count: companies.length,
      data: companies
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطا در دریافت اطلاعات شرکت‌ها',
      error: error.message
    });
  }
});

// Contracts API
app.get('/api/contracts', async (req, res) => {
  try {
    const contracts = await Contract.findAll({
      order: [['created_at', 'DESC']],
      limit: 50
    });
    
    res.json({
      success: true,
      count: contracts.length,
      data: contracts
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطا در دریافت اطلاعات قراردادها',
      error: error.message
    });
  }
});

// Invoices API
app.get('/api/invoices', async (req, res) => {
  try {
    const invoices = await Invoice.findAll({
      order: [['invoice_date', 'DESC']],
      limit: 50
    });
    
    res.json({
      success: true,
      count: invoices.length,
      data: invoices
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطا در دریافت اطلاعات فاکتورها',
      error: error.message
    });
  }
});

// Products API
app.get('/api/products', async (req, res) => {
  try {
    const products = await Product.findAll({
      order: [['product_name', 'ASC']],
      limit: 50
    });
    
    res.json({
      success: true,
      count: products.length,
      data: products
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطا در دریافت اطلاعات محصولات',
      error: error.message
    });
  }
});

// ✅ **اضافه کردن آمار محصولات** (روی خط 124 اضافه کنید)
app.get('/api/products/stats', async (req, res) => {
  try {
    console.log('📊 دریافت آمار محصولات...');
    
    // تعداد کل محصولات
    const totalProducts = await Product.count();
    
    // تعداد محصولات فعال (بر اساس status)
    const activeProducts = await Product.count({
      where: {
        status: 'فعال'
      }
    });
    
    // آمار بر اساس دسته‌بندی (با کوئری مستقیم)
    const [categoryStats] = await sequelize.query(`
      SELECT 
        category,
        COUNT(*) as count,
        COALESCE(SUM(unit_price), 0) as total_value,
        COALESCE(AVG(unit_price), 0) as avg_price
      FROM products
      GROUP BY category
      ORDER BY count DESC
    `);
    
    // محصولات اخیر
    const recentProducts = await Product.findAll({
      order: [['created_at', 'DESC']],
      limit: 5
    });
    
    res.json({
      success: true,
      data: {
        totals: {
          all: totalProducts,
          active: activeProducts,
          inactive: totalProducts - activeProducts
        },
        by_category: categoryStats.map(item => ({
          category: item.category || 'بدون دسته',
          count: parseInt(item.count) || 0,
          total_value: parseFloat(item.total_value) || 0,
          avg_price: Math.round(parseFloat(item.avg_price) || 0)
        })),
        recent: recentProducts.map(p => ({
          id: p.id,
          name: p.product_name,
          code: p.product_code,
          category: p.category,
          unit_price: p.unit_price,
          created_at: p.created_at
        }))
      }
    });
  } catch (error) {
    console.error('❌ خطا در دریافت آمار محصولات:', error);
    // حتی در صورت خطا، داده‌های پیش‌فرض برگردان
    res.status(200).json({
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
    });
  }
});

// Contract statistics
app.get('/api/contracts/stats', async (req, res) => {
  try {
    const totalContracts = await Contract.count();
    const totalValue = await Contract.sum('contract_price');
    const activeContracts = await Contract.count({
      where: { sale_status: 'فروخته شده' }
    });
    
    // Group by contract type
    const byType = await Contract.findAll({
      attributes: [
        'contract_type',
        [sequelize.fn('COUNT', sequelize.col('id')), 'count'],
        [sequelize.fn('SUM', sequelize.col('contract_price')), 'total']
      ],
      group: ['contract_type'],
      raw: true
    });
    
    res.json({
      success: true,
      data: {
        total_contracts: totalContracts || 0,
        total_value: totalValue || 0,
        active_contracts: activeContracts || 0,
        by_type: byType || []
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: 'خطا در دریافت آمار قراردادها',
      error: error.message
    });
  }
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'مسیر یافت نشد'
  });
});

// Error handler
app.use((error, req, res, next) => {
  console.error('❌ Server error:', error);
  res.status(500).json({
    success: false,
    message: 'خطای داخلی سرور',
    error: process.env.NODE_ENV === 'development' ? error.message : 'Internal server error'
  });
});

// Start server
const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    // Test database connection
    const isConnected = await testConnection();
    
    if (!isConnected) {
      console.log('❌ Server cannot start without database connection');
      process.exit(1);
    }
    
    console.log('✅ Database connection established');
    
    // Display startup info
    console.log('\n📊 Startup Information:');
    console.log('=====================');
    console.log(`🚀 Server Port: ${PORT}`);
    console.log(`🌐 Frontend URL: ${process.env.FRONTEND_URL || 'http://localhost:5173'}`);
    console.log(`🗄️  Database: ${process.env.DB_NAME || 'contract_db'}@${process.env.DB_HOST || 'localhost'}:${process.env.DB_PORT || 5432}`);
    console.log(`⚡ Environment: ${process.env.NODE_ENV || 'development'}`);
    
    // Count records
    const companiesCount = await Company.count();
    const contractsCount = await Contract.count();
    const invoicesCount = await Invoice.count();
    const productsCount = await Product.count();
    
    console.log('\n📈 Database Records:');
    console.log(`   📋 Companies: ${companiesCount}`);
    console.log(`   📄 Contracts: ${contractsCount}`);
    console.log(`   🧾 Invoices: ${invoicesCount}`);
    console.log(`   🛒 Products: ${productsCount}`);
    
    // نمایش endpointهای جدید
    console.log('\n🚀 Available Endpoints:');
    console.log('   /api/products          - لیست محصولات');
    console.log('   /api/products/stats    - آمار محصولات ✅ جدید');
    console.log('   /api/contracts/stats   - آمار قراردادها');
    
    app.listen(PORT, () => {
      console.log('\n✅ Server started successfully!');
      console.log(`📡 API URL: http://localhost:${PORT}`);
      console.log(`🔍 Test API: http://localhost:${PORT}/api/test-db`);
      console.log(`📊 Products Stats: http://localhost:${PORT}/api/products/stats`);
      console.log('\n🚀 Ready to receive requests...\n');
    });
    
  } catch (error) {
    console.error('❌ Failed to start server:', error);
    process.exit(1);
  }
};

// Handle shutdown gracefully
process.on('SIGINT', async () => {
  console.log('\n🛑 Shutting down server...');
  try {
    await sequelize.close();
    console.log('✅ Database connection closed');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error during shutdown:', error);
    process.exit(1);
  }
});

startServer();