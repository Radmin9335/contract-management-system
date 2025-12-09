// /backend/src/controllers/contractController.js
const Contract = require('../models/Contract');
const Company = require('../models/Company');
const Invoice = require('../models/Invoice');
const { Op } = require('sequelize');
const moment = require('moment');

class AppError extends Error {
  constructor(message, status = 500, name = 'AppError') {
    super(message);
    this.status = status;
    this.name = name;
  }
}

const contractController = {
  /**
   * دریافت لیست قراردادها
   */
  getAllContracts: async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        status = '',
        type = '',
        company_id = '',
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;

      // ایجاد شرطهای جستجو
      const whereConditions = {};

      if (search) {
        whereConditions[Op.or] = [
          { title: { [Op.like]: `%${search}%` } },
          { contract_number: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } }
        ];
      }

      if (status) {
        whereConditions.status = status;
      }

      if (type) {
        whereConditions.type = type;
      }

      if (company_id) {
        whereConditions.company_id = company_id;
      }

      // دریافت قراردادها با اطلاعات شرکت
      const { count, rows: contracts } = await Contract.findAndCountAll({
        where: whereConditions,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sortBy, sortOrder.toUpperCase()]],
        include: [{
          model: Company,
          as: 'company',
          attributes: ['id', 'name', 'type', 'phone', 'email']
        }],
        attributes: { exclude: ['updated_by', 'approved_by'] }
      });

      res.json({
        success: true,
        data: contracts,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('خطا در دریافت قراردادها:', error);
      next(error);
    }
  },

  /**
   * دریافت یک قرارداد
   */
  getContractById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const contract = await Contract.findByPk(id, {
        include: [
          {
            model: Company,
            as: 'company',
            attributes: { exclude: ['created_by', 'updated_by'] }
          },
          {
            model: Invoice,
            as: 'invoices',
            attributes: ['id', 'invoice_number', 'amount', 'status', 'issue_date', 'due_date', 'payment_date'],
            order: [['issue_date', 'DESC']]
          }
        ]
      });

      if (!contract) {
        throw new AppError('قرارداد مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // محاسبه وضعیت پرداختها به صورت ساده
      const invoices = await Invoice.findAll({
        where: { contract_id: id },
        attributes: ['id', 'amount', 'status']
      });

      const paymentStats = {
        total_invoices: invoices.length,
        total_amount: invoices.reduce((sum, invoice) => sum + (parseFloat(invoice.amount) || 0), 0),
        paid_amount: invoices
          .filter(inv => inv.status === 'پرداخت شده')
          .reduce((sum, inv) => sum + (parseFloat(inv.amount) || 0), 0),
        paid_count: invoices.filter(inv => inv.status === 'پرداخت شده').length,
        overdue_count: invoices.filter(inv => inv.status === 'منقضی شده').length
      };

      const contractData = contract.toJSON();
      contractData.payment_stats = {
        ...paymentStats,
        remaining_amount: contractData.amount - paymentStats.paid_amount
      };

      // محاسبه پیشرفت
      if (contractData.start_date && contractData.end_date) {
        const start = moment(contractData.start_date);
        const end = moment(contractData.end_date);
        const today = moment();
        
        const totalDays = end.diff(start, 'days');
        const daysPassed = today.diff(start, 'days');
        
        contractData.progress = {
          total_days: totalDays,
          days_passed: daysPassed,
          days_remaining: Math.max(0, totalDays - daysPassed),
          percentage: Math.min(100, Math.max(0, (daysPassed / totalDays) * 100))
        };
      }

      res.json({
        success: true,
        data: contractData
      });
    } catch (error) {
      console.error('خطا در دریافت قرارداد:', error);
      next(error);
    }
  },

  /**
   * ایجاد قرارداد جدید
   */
  createContract: async (req, res, next) => {
    try {
      const contractData = req.body;

      // بررسی وجود شرکت
      const company = await Company.findByPk(contractData.company_id);
      if (!company) {
        throw new AppError('شرکت مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // تولید شماره قرارداد خودکار اگر ارسال نشده
      if (!contractData.contract_number) {
        const year = new Date().getFullYear();
        const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
        const count = await Contract.count({
          where: {
            created_at: {
              [Op.gte]: new Date(`${year}-01-01`),
              [Op.lt]: new Date(`${year + 1}-01-01`)
            }
          }
        });
        
        contractData.contract_number = `CON-${year}-${month}-${(count + 1).toString().padStart(3, '0')}`;
      }

      // بررسی عدم تکراری بودن شماره قرارداد
      const existingContract = await Contract.findOne({
        where: { contract_number: contractData.contract_number }
      });

      if (existingContract) {
        throw new AppError('شماره قرارداد تکراری است', 409);
      }

      // محاسبه مدت قرارداد
      if (contractData.start_date && contractData.end_date) {
        const start = moment(contractData.start_date);
        const end = moment(contractData.end_date);
        contractData.duration_days = end.diff(start, 'days');
      }

      // ایجاد قرارداد
      const contract = await Contract.create({
        ...contractData,
        created_by: req.user?.id || 1
      });

      res.status(201).json({
        success: true,
        message: 'قرارداد با موفقیت ایجاد شد',
        data: contract
      });
    } catch (error) {
      console.error('خطا در ایجاد قرارداد:', error);
      next(error);
    }
  },

  /**
   * به‌روزرسانی قرارداد
   */
  updateContract: async (req, res, next) => {
    try {
      const { id } = req.params;
      const contractData = req.body;

      const contract = await Contract.findByPk(id);
      if (!contract) {
        throw new AppError('قرارداد مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی تغییر شرکت
      if (contractData.company_id && contractData.company_id !== contract.company_id) {
        const company = await Company.findByPk(contractData.company_id);
        if (!company) {
          throw new AppError('شرکت مورد نظر یافت نشد', 404, 'NotFoundError');
        }
      }

      // بررسی عدم تکراری بودن شماره قرارداد
      if (contractData.contract_number && contractData.contract_number !== contract.contract_number) {
        const existingContract = await Contract.findOne({
          where: {
            contract_number: contractData.contract_number,
            id: { [Op.ne]: id }
          }
        });

        if (existingContract) {
          throw new AppError('شماره قرارداد تکراری است', 409);
        }
      }

      // محاسبه مجدد مدت قرارداد
      if ((contractData.start_date || contract.start_date) && (contractData.end_date || contract.end_date)) {
        const start = moment(contractData.start_date || contract.start_date);
        const end = moment(contractData.end_date || contract.end_date);
        contractData.duration_days = end.diff(start, 'days');
      }

      // به‌روزرسانی قرارداد
      await contract.update({
        ...contractData,
        updated_by: req.user?.id || 1
      });

      res.json({
        success: true,
        message: 'قرارداد با موفقیت به‌روزرسانی شد',
        data: contract
      });
    } catch (error) {
      console.error('خطا در به‌روزرسانی قرارداد:', error);
      next(error);
    }
  },

  /**
   * حذف قرارداد
   */
  deleteContract: async (req, res, next) => {
    try {
      const { id } = req.params;

      const contract = await Contract.findByPk(id);
      if (!contract) {
        throw new AppError('قرارداد مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی وجود فاکتورها
      const invoiceCount = await Invoice.count({
        where: { contract_id: id }
      });

      if (invoiceCount > 0) {
        throw new AppError(
          'امکان حذف قرارداد با فاکتورهای ثبت شده وجود ندارد',
          400,
          'ValidationError'
        );
      }

      await contract.destroy();

      res.json({
        success: true,
        message: 'قرارداد با موفقیت حذف شد'
      });
    } catch (error) {
      console.error('خطا در حذف قرارداد:', error);
      next(error);
    }
  },

  /**
   * تغییر وضعیت قرارداد
   */
  changeContractStatus: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['پیش‌نویس', 'در انتظار تایید', 'فعال', 'معلق', 'منقضی', 'لغو شده', 'پایان یافته'];
      
      if (!validStatuses.includes(status)) {
        throw new AppError('وضعیت نامعتبر', 400, 'ValidationError');
      }

      const contract = await Contract.findByPk(id);
      if (!contract) {
        throw new AppError('قرارداد مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // اعمال تغییر وضعیت
      await contract.update({
        status,
        ...(status === 'فعال' ? { 
          approved_by: req.user?.id || 1,
          approved_at: new Date()
        } : {})
      });

      res.json({
        success: true,
        message: `وضعیت قرارداد به "${status}" تغییر یافت`,
        data: contract
      });
    } catch (error) {
      console.error('خطا در تغییر وضعیت قرارداد:', error);
      next(error);
    }
  },

  /**
   * دریافت آمار قراردادها
   */
  getContractStats: async (req, res, next) => {
    try {
      // دریافت همه قراردادها و محاسبات دستی
      const allContracts = await Contract.findAll();
      
      const totalContracts = allContracts.length;
      const totalAmount = allContracts.reduce((sum, contract) => 
        sum + (parseFloat(contract.amount) || 0), 0);
      const avgAmount = totalContracts > 0 ? totalAmount / totalContracts : 0;
      const maxAmount = Math.max(...allContracts.map(c => parseFloat(c.amount) || 0));
      const minAmount = Math.min(...allContracts.filter(c => c.amount > 0).map(c => parseFloat(c.amount) || 0));

      // آمار بر اساس وضعیت
      const statusStats = {};
      allContracts.forEach(contract => {
        const status = contract.status;
        if (!statusStats[status]) {
          statusStats[status] = { count: 0, amount: 0 };
        }
        statusStats[status].count++;
        statusStats[status].amount += parseFloat(contract.amount) || 0;
      });

      // آمار بر اساس نوع
      const typeStats = {};
      allContracts.forEach(contract => {
        const type = contract.type;
        if (!typeStats[type]) {
          typeStats[type] = { count: 0, amount: 0 };
        }
        typeStats[type].count++;
        typeStats[type].amount += parseFloat(contract.amount) || 0;
      });

      // قراردادهای در حال اتمام (30 روز آینده)
      const endingContracts = allContracts
        .filter(contract => {
          if (contract.status !== 'فعال' || !contract.end_date) return false;
          const daysRemaining = moment(contract.end_date).diff(moment(), 'days');
          return daysRemaining >= 0 && daysRemaining <= 30;
        })
        .sort((a, b) => moment(a.end_date).diff(moment(b.end_date)))
        .slice(0, 5)
        .map(contract => ({
          id: contract.id,
          title: contract.title,
          end_date: contract.end_date,
          amount: contract.amount,
          days_remaining: moment(contract.end_date).diff(moment(), 'days')
        }));

      res.json({
        success: true,
        data: {
          totals: {
            contracts: totalContracts,
            amount: totalAmount,
            avg_amount: avgAmount,
            max_amount: maxAmount,
            min_amount: minAmount
          },
          by_status: Object.entries(statusStats).map(([status, stats]) => ({
            status,
            count: stats.count,
            amount: stats.amount
          })),
          by_type: Object.entries(typeStats).map(([type, stats]) => ({
            type,
            count: stats.count,
            amount: stats.amount
          })),
          ending_soon: endingContracts
        }
      });
    } catch (error) {
      console.error('خطا در دریافت آمار قراردادها:', error);
      next(error);
    }
  },

  /**
   * دریافت قراردادهای یک شرکت
   */
  getCompanyContracts: async (req, res, next) => {
    try {
      const { companyId } = req.params;
      const { status = '' } = req.query;

      const whereConditions = { company_id: companyId };
      
      if (status) {
        whereConditions.status = status;
      }

      const contracts = await Contract.findAll({
        where: whereConditions,
        attributes: ['id', 'contract_number', 'title', 'amount', 'status', 'start_date', 'end_date', 'type'],
        order: [['created_at', 'DESC']]
      });

      res.json({
        success: true,
        data: contracts
      });
    } catch (error) {
      console.error('خطا در دریافت قراردادهای شرکت:', error);
      next(error);
    }
  },

  /**
   * جستجوی سریع قراردادها
   */
  searchContracts: async (req, res, next) => {
    try {
      const { query } = req.query;

      if (!query || query.length < 2) {
        return res.json({
          success: true,
          data: []
        });
      }

      const contracts = await Contract.findAll({
        where: {
          [Op.or]: [
            { title: { [Op.like]: `%${query}%` } },
            { contract_number: { [Op.like]: `%${query}%` } }
          ]
        },
        include: [{
          model: Company,
          as: 'company',
          attributes: ['id', 'name']
        }],
        attributes: ['id', 'contract_number', 'title', 'amount', 'status', 'company_id'],
        limit: 10
      });

      res.json({
        success: true,
        data: contracts
      });
    } catch (error) {
      console.error('خطا در جستجوی قراردادها:', error);
      next(error);
    }
  },

  /**
   * دریافت گزارش قراردادها
   */
  getContractReport: async (req, res, next) => {
    try {
      const { 
        start_date, 
        end_date, 
        status, 
        type, 
        company_id
      } = req.query;

      const whereConditions = {};

      if (start_date && end_date) {
        whereConditions.start_date = {
          [Op.between]: [start_date, end_date]
        };
      }

      if (status) {
        whereConditions.status = status;
      }

      if (type) {
        whereConditions.type = type;
      }

      if (company_id) {
        whereConditions.company_id = company_id;
      }

      const contracts = await Contract.findAll({
        where: whereConditions,
        include: [{
          model: Company,
          as: 'company',
          attributes: ['id', 'name', 'national_id']
        }],
        order: [['start_date', 'DESC']]
      });

      res.json({
        success: true,
        data: contracts
      });
    } catch (error) {
      console.error('خطا در دریافت گزارش قراردادها:', error);
      next(error);
    }
  }
};

module.exports = contractController;