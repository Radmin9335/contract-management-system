const { Sequelize } = require('sequelize');
require('dotenv').config();

// ایجاد اتصال به PostgreSQL
const sequelize = new Sequelize(
  process.env.DB_NAME || 'contract_db',
  process.env.DB_USER || 'postgres',
  process.env.DB_PASSWORD || '',
  {
    host: process.env.DB_HOST || 'localhost',
    port: process.env.DB_PORT || 5432,
    dialect: 'postgres',
    logging: process.env.NODE_ENV === 'development' ? console.log : false,
    pool: {
      max: 5,
      min: 0,
      acquire: 30000,
      idle: 10000
    },
    define: {
      timestamps: false, // چون جداول شما created_at دارند
      freezeTableName: true // نام جدول‌ها تغییر نکند
    },
    dialectOptions: {
      // تنظیمات اضافی برای PostgreSQL
      ssl: process.env.DB_SSL === 'true' ? {
        require: true,
        rejectUnauthorized: false
      } : false
    }
  }
);

// تابع تست اتصال
const testConnection = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ PostgreSQL connection established successfully.');
    
    // دریافت اطلاعات نسخه
    const result = await sequelize.query('SELECT version();');
    console.log('📊 PostgreSQL Version:', result[0][0].version);
    
    // نمایش جداول موجود
    const tables = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public'
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);
    
    console.log(`📋 Available tables (${tables[0].length}):`);
    tables[0].forEach(table => {
      console.log(`   - ${table.table_name}`);
    });
    
    return true;
  } catch (error) {
    console.error('❌ Unable to connect to PostgreSQL:', error.message);
    console.error('📌 Connection details:', {
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      host: process.env.DB_HOST,
      port: process.env.DB_PORT
    });
    console.error('💡 Tip: Check your .env file and PostgreSQL credentials');
    return false;
  }
};

module.exports = { 
  sequelize, 
  testConnection 
};