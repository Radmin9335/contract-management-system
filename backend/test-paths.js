console.log('🔍 بررسی مسیرها و وابستگی‌ها\n');

const path = require('path');
const fs = require('fs');

console.log('📁 مسیر فعلی:', __dirname);
console.log('🏠 مسیر ریشه:', process.cwd());

// بررسی وجود فایل‌ها
const filesToCheck = [
  'src/config/database.js',
  'src/models/Company.js',
  'src/models/Contract.js',
  'src/models/Invoice.js',
  'src/models/Product.js'
];

console.log('\n📋 بررسی فایل‌ها:');
filesToCheck.forEach(file => {
  const fullPath = path.join(__dirname, file);
  const exists = fs.existsSync(fullPath);
  console.log(`${exists ? '✅' : '❌'} ${file}`);
  if (!exists) {
    console.log(`   📍 مسیر: ${fullPath}`);
  }
});

// تست require
console.log('\n🔄 تست require:');
try {
  console.log('1. در حال require کردن sequelize...');
  const { Sequelize } = require('sequelize');
  console.log('   ✅ موفق');
  
  console.log('2. در حال require کردن dotenv...');
  require('dotenv').config();
  console.log('   ✅ موفق');
  
  console.log('3. در حال خواندن .env...');
  console.log(`   DB_NAME: ${process.env.DB_NAME || 'تعریف نشده'}`);
  console.log(`   DB_USER: ${process.env.DB_USER || 'تعریف نشده'}`);
  console.log(`   DB_HOST: ${process.env.DB_HOST || 'تعریف نشده'}`);
  
} catch (error) {
  console.error(`   ❌ خطا: ${error.message}`);
}