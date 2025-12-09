const { sequelize, testConnection } = require('../config/database');
const Company = require('../models/Company');
const Contract = require('../models/Contract');
const Invoice = require('../models/Invoice');
const Product = require('../models/Product');

async function syncDatabase() {
  try {
    console.log('🔄 شروع همگام‌سازی با PostgreSQL...');
    
    // تست اتصال به دیتابیس
    const isConnected = await testConnection();
    if (!isConnected) {
      console.error('❌ نمی‌توان به دیتابیس متصل شد');
      process.exit(1);
    }

    // همگام‌سازی مدل‌ها - فقط ایجاد اگر وجود ندارند
    console.log('🏗️  بررسی و همگام‌سازی جداول...');
    
    // همگام‌سازی بدون حذف داده‌های موجود
    await Company.sync({ alter: false });
    console.log('✅ جدول companies بررسی شد');
    
    await Contract.sync({ alter: false });
    console.log('✅ جدول contracts_main بررسی شد');
    
    await Invoice.sync({ alter: false });
    console.log('✅ جدول invoices بررسی شد');
    
    // **اصلاح خاص برای جدول products**
    await syncProductsSafely();
    
    // نمایش تعداد رکوردها
    await showTableCounts();
    
    console.log('🎉 عملیات همگام‌سازی کامل شد!');
    
    return true;
  } catch (error) {
    console.error('❌ خطا در همگام‌سازی دیتابیس:');
    console.error('📌 پیام:', error.message);
    
    if (error.original) {
      console.error('📌 خطای اصلی:', error.original.message);
    }
    
    return false;
  }
}

async function syncProductsSafely() {
  try {
    console.log('🔍 بررسی جدول products...');
    
    // اول بررسی کنیم جدول وجود دارد یا نه
    const [tableExists] = await sequelize.query(
      `SELECT EXISTS (
        SELECT FROM information_schema.tables 
        WHERE table_schema = 'public' 
        AND table_name = 'products'
      )`
    );
    
    if (tableExists[0].exists) {
      console.log('📋 جدول products از قبل وجود دارد');
      
      // بررسی کنیم آیا sync لازم است یا نه
      // بدون sync کردن، فقط بررسی می‌کنیم
      console.log('✅ جدول products بررسی شد (بدون تغییر ساختار)');
      
      // تست می‌کنیم که مدل بتواند به جدول متصل شود
      try {
        const testProduct = await Product.findOne({
          limit: 1,
          raw: true
        });
        if (testProduct) {
          console.log('✅ اتصال مدل Product به جدول تایید شد');
        }
      } catch (connectError) {
        console.log('⚠️ هشدار: مدل Product ممکن است با جدول موجود مطابقت نداشته باشد');
      }
    } else {
      console.log('➕ جدول products وجود ندارد، در حال ایجاد...');
      
      // جدول را با تنظیمات ایمن ایجاد می‌کنیم
      // ابتدا ایندکس‌ها را حذف می‌کنیم تا خطا ندهد
      const tempModel = { ...Product };
      
      // ایجاد جدول بدون ایندکس‌های مشکل‌ساز
      await sequelize.query(`
        CREATE TABLE IF NOT EXISTS products (
          id SERIAL PRIMARY KEY,
          product_name VARCHAR(255) NOT NULL,
          product_code VARCHAR(50),
          description TEXT,
          category VARCHAR(100),
          unit_price DECIMAL(15,2) NOT NULL,
          status VARCHAR(50),
          created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
          updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
        )
      `);
      
      console.log('✅ جدول products ایجاد شد (بدون ایندکس‌های اضافی)');
    }
  } catch (error) {
    console.error('❌ خطا در همگام‌سازی جدول products:', error.message);
    console.log('⏭️ ادامه عملیات با این جدول...');
  }
}

async function showTableCounts() {
  try {
    console.log('\n📊 تعداد رکوردهای موجود در جداول:');
    
    // تعداد شرکت‌ها
    const companyCount = await Company.count();
    console.log(`   📋 companies: ${companyCount} رکورد`);
    
    // تعداد قراردادها
    const contractCount = await Contract.count();
    console.log(`   📄 contracts_main: ${contractCount} رکورد`);
    
    // تعداد فاکتورها
    const invoiceCount = await Invoice.count();
    console.log(`   🧾 invoices: ${invoiceCount} رکورد`);
    
    // تعداد محصولات - با کوئری مستقیم برای اطمینان
    try {
      const [productResult] = await sequelize.query('SELECT COUNT(*) as count FROM products');
      const productCount = productResult[0]?.count || 0;
      console.log(`   🛒 products: ${productCount} رکورد`);
    } catch (productError) {
      console.log(`   🛒 products: خطا در شمارش - ${productError.message}`);
    }
    
    // تست کوئری ساده
    console.log('\n🧪 تست کوئری‌های نمونه:');
    
    if (companyCount > 0) {
      const sampleCompany = await Company.findOne();
      console.log(`   👤 نمونه شرکت: ${sampleCompany.name} (${sampleCompany.code})`);
    }
    
    if (contractCount > 0) {
      const sampleContract = await Contract.findOne();
      console.log(`   📝 نمونه قرارداد: ${sampleContract.contract_number} - ${sampleContract.contract_title}`);
    }
    
    if (invoiceCount > 0) {
      const sampleInvoice = await Invoice.findOne();
      console.log(`   💰 نمونه فاکتور: ${sampleInvoice.invoice_number} - ${sampleInvoice.invoice_title}`);
    }
    
    // تست محصول با کوئری مستقیم
    try {
      const [sampleProductResult] = await sequelize.query(`
        SELECT product_name, product_code 
        FROM products 
        LIMIT 1
      `);
      
      if (sampleProductResult.length > 0) {
        const sampleProduct = sampleProductResult[0];
        console.log(`   🎯 نمونه محصول: ${sampleProduct.product_name} (${sampleProduct.product_code || 'بدون کد'})`);
      }
    } catch (sampleError) {
      console.log('   🎯 نمونه محصول: خطا در دریافت نمونه');
    }
    
  } catch (error) {
    console.error('   ⚠️ خطا در نمایش آمار:', error.message);
  }
}

// اگر این فایل مستقیماً اجرا شد
if (require.main === module) {
  syncDatabase()
    .then((success) => {
      if (success) {
        console.log('\n✨ عملیات همگام‌سازی با موفقیت تکمیل شد!');
        console.log('\n🚀 راه‌اندازی سرور:');
        console.log('   1. npm run dev');
        console.log('   2. مرورگر: http://localhost:5000');
        console.log('   3. تست اتصال: http://localhost:5000/api/test-db');
        process.exit(0);
      } else {
        console.log('\n❌ عملیات همگام‌سازی ناموفق بود');
        process.exit(1);
      }
    })
    .catch((error) => {
      console.error('\n❌ خطای غیرمنتظره:', error);
      if (error.message) console.error('📌 پیام:', error.message);
      if (error.stack) console.error('📌 Stack:', error.stack);
      process.exit(1);
    });
}

module.exports = {
  syncDatabase,
  showTableCounts
};