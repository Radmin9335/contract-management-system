// /backend/test-require.js
console.log('🔧 تست require فایل‌ها...');

try {
  const errorHandler = require('./src/middleware/errorHandler');
  console.log('✅ errorHandler کار می‌کند');
  
  const auth = require('./src/middleware/auth');
  console.log('✅ auth کار می‌کند');
  
  const companyRoutes = require('./src/routes/companyRoutes');
  console.log('✅ companyRoutes کار می‌کند');
  
  console.log('🎉 همه چیز OK!');
} catch (error) {
  console.error('❌ خطا:', error.message);
  console.error('📌 مسیر خطا:', error.stack);
}