const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Invoice = sequelize.define('Invoice', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'id'
  },
  invoice_title: {
    type: DataTypes.STRING(255),
    field: 'invoice_title'
  },
  contract_number: {
    type: DataTypes.STRING(100),
    field: 'contract_number'
  },
  product_number: {
    type: DataTypes.STRING(100),
    field: 'product_number'
  },
  product_name: {
    type: DataTypes.STRING(255),
    field: 'product_name'
  },
  invoice_number: {
    type: DataTypes.STRING(100),
    unique: true,
    field: 'invoice_number'
  },
  amount_without_vat: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'amount_without_vat'
  },
  amount_with_vat: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'amount_with_vat'
  },
  invoice_date: {
    type: DataTypes.DATEONLY,
    field: 'invoice_date'
  },
  send_date: {
    type: DataTypes.DATEONLY,
    field: 'send_date'
  },
  invoice_status: {
    type: DataTypes.STRING(50),
    field: 'invoice_status'
  },
  paid_amount: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'paid_amount'
  },
  created_at: {
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'invoices',
  timestamps: false,
  underscored: true
});

module.exports = Invoice;