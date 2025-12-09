const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Product = sequelize.define('product', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true
  },
  product_name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'product_name'
  },
  product_code: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'product_code'
  },
  category: {
    type: DataTypes.STRING(100),
    allowNull: true,
    defaultValue: 'خدمات'
  },
  unit_price: {
    type: DataTypes.DECIMAL(15, 2),
    allowNull: false,
    field: 'unit_price'
  },
  description: {
    type: DataTypes.TEXT,
    allowNull: true
  },
  status: {
    type: DataTypes.STRING(50),
    allowNull: true,
    field: 'status'
  },
  created_at: {
    type: DataTypes.DATE,
    allowNull: true,
    field: 'created_at'
  }
}, {
  tableName: 'products',
  timestamps: false, // چون خودمان created_at داریم
  indexes: [] // هیچ ایندکسی نداریم
});

module.exports = Product;