// /backend/test-postgres.js
const { Sequelize } = require('sequelize');

const sequelize = new Sequelize(
  'contract_system', // نام دیتابیس
  'postgres', // کاربر
  'radmin9335', // رمز
  {
    host: 'localhost',
    port: 5432,
    dialect: 'postgres',
    logging: console.log
  }
);

async function testPostgres() {
  try {
    console.log('🔄 در حال اتصال به PostgreSQL...');
    await sequelize.authenticate();
    console.log('✅ اتصال به PostgreSQL موفق!');
    
    // تست query ساده
    const [results] = await sequelize.query('SELECT 1 + 1 AS result, version() as pg_version');
    console.log('✅ Query تست:', results);
    
    // نمایش نسخه PostgreSQL
    console.log('📊 نسخه PostgreSQL:', results[0].pg_version);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ خطا:', error.message);
    
    if (error.original) {
      console.error('📌 کد خطا:', error.original.code);
      console.error('📌 جزئیات:', error.original.message);
    }
    
    // پیشنهادات
    console.log('\n🔧 پیشنهادات عیب‌یابی:');
    console.log('1. مطمئن شوید PostgreSQL اجراست');
    console.log('2. از pgAdmin برای اتصال تست استفاده کنید');
    console.log('3. اطلاعات اتصال را بررسی کنید');
    console.log('4. پورت 5432 را بررسی کنید (netstat -an | findstr 5432)');
    
    process.exit(1);
  }
}

testPostgres();