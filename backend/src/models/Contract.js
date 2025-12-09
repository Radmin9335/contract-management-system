const { DataTypes } = require('sequelize');
const { sequelize } = require('../config/database');

const Contract = sequelize.define('Contract', {
  id: {
    type: DataTypes.INTEGER,
    primaryKey: true,
    autoIncrement: true,
    field: 'id'
  },
  company_name: {
    type: DataTypes.STRING(255),
    field: 'company_name'
  },
  company_code: {
    type: DataTypes.STRING(100),
    field: 'company_code'
  },
  product_name: {
    type: DataTypes.STRING(255),
    field: 'product_name'
  },
  product_code: {
    type: DataTypes.STRING(100),
    field: 'product_code'
  },
  company_address: {
    type: DataTypes.TEXT,
    field: 'company_address'
  },
  company_phone: {
    type: DataTypes.STRING(20),
    field: 'company_phone'
  },
  company_identifier: {
    type: DataTypes.STRING(100),
    field: 'company_identifier'
  },
  financial_officer_name: {
    type: DataTypes.STRING(100),
    field: 'financial_officer_name'
  },
  financial_officer_phone: {
    type: DataTypes.STRING(20),
    field: 'financial_officer_phone'
  },
  contract_officer_name: {
    type: DataTypes.STRING(100),
    field: 'contract_officer_name'
  },
  contract_officer_phone: {
    type: DataTypes.STRING(20),
    field: 'contract_officer_phone'
  },
  it_officer_name: {
    type: DataTypes.STRING(100),
    field: 'it_officer_name'
  },
  it_officer_phone: {
    type: DataTypes.STRING(20),
    field: 'it_officer_phone'
  },
  customer_type: {
    type: DataTypes.STRING(50),
    field: 'customer_type'
  },
  contract_name: {
    type: DataTypes.STRING(255),
    field: 'contract_name'
  },
  contract_title: {
    type: DataTypes.STRING(255),
    field: 'contract_title'
  },
  contract_number: {
    type: DataTypes.STRING(100),
    unique: true,
    field: 'contract_number'
  },
  contract_type: {
    type: DataTypes.STRING(100),
    field: 'contract_type'
  },
  contract_start_date: {
    type: DataTypes.DATEONLY,
    field: 'contract_start_date'
  },
  contract_announce_date: {
    type: DataTypes.DATEONLY,
    field: 'contract_announce_date'
  },
  warranty_start_date: {
    type: DataTypes.DATEONLY,
    field: 'warranty_start_date'
  },
  warranty_end_date: {
    type: DataTypes.DATEONLY,
    field: 'warranty_end_date'
  },
  renewal_start_date: {
    type: DataTypes.DATEONLY,
    field: 'renewal_start_date'
  },
  renewal_end_date: {
    type: DataTypes.DATEONLY,
    field: 'renewal_end_date'
  },
  contract_price: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'contract_price'
  },
  supervisor_unit: {
    type: DataTypes.STRING(100),
    field: 'supervisor_unit'
  },
  sale_status: {
    type: DataTypes.STRING(50),
    field: 'sale_status'
  },
  letter_send_datetime: {
    type: DataTypes.DATE,
    field: 'letter_send_datetime'
  },
  purchase_confirm_datetime: {
    type: DataTypes.DATE,
    field: 'purchase_confirm_datetime'
  },
  purchase_send_datetime: {
    type: DataTypes.DATE,
    field: 'purchase_send_datetime'
  },
  contract_announce_datetime: {
    type: DataTypes.DATE,
    field: 'contract_announce_datetime'
  },
  initial_price: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'initial_price'
  },
  final_price: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'final_price'
  },
  discount_amount: {
    type: DataTypes.DECIMAL(15, 2),
    field: 'discount_amount'
  },
  created_at: {
    type: DataTypes.DATE,
    field: 'created_at',
    defaultValue: DataTypes.NOW
  }
}, {
  tableName: 'contracts_main',
  timestamps: false,
  underscored: true
});

module.exports = Contract;