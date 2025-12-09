const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Company = sequelize.define('Company', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'id'
  },
  name: {
    type: DataTypes.STRING(255),
    allowNull: false,
    field: 'name'
  },
  code: {
    type: DataTypes.STRING(100),
    unique: true,
    field: 'code'
  },
  phone: {
    type: DataTypes.STRING(20),
    field: 'phone'
  },
  address: {
    type: DataTypes.TEXT,
    field: 'address'
  },
  company_type: {
    type: DataTypes.STRING(100),
    field: 'company_type'
  },
  created_at: {
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: DataTypes.NOW
  },
  updated_at: {
    type: DataTypes.DATE,
    field: 'updated_at',
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'companies',
  timestamps: false,
  underscored: true
});

module.exports = Company;