// /backend/src/controllers/invoiceController.js
const Invoice = require('../models/Invoice');
const Contract = require('../models/Contract');
const Company = require('../models/Company');
const { Op } = require('sequelize');
const moment = require('moment');

class AppError extends Error {
  constructor(message, status = 500, name = 'AppError') {
    super(message);
    this.status = status;
    this.name = name;
  }
}

const invoiceController = {
  /**
   * دریافت لیست فاکتورها
   */
  getAllInvoices: async (req, res, next) => {
    try {
      const {
        page = 1,
        limit = 10,
        search = '',
        status = '',
        contract_id = '',
        sortBy = 'created_at',
        sortOrder = 'DESC'
      } = req.query;

      const offset = (page - 1) * limit;

      // ایجاد شرطهای جستجو
      const whereConditions = {};

      if (search) {
        whereConditions[Op.or] = [
          { title: { [Op.like]: `%${search}%` } },
          { invoice_number: { [Op.like]: `%${search}%` } },
          { description: { [Op.like]: `%${search}%` } }
        ];
      }

      if (status) {
        whereConditions.status = status;
      }

      if (contract_id) {
        whereConditions.contract_id = contract_id;
      }

      // دریافت فاکتورها با اطلاعات قرارداد و شرکت
      const { count, rows: invoices } = await Invoice.findAndCountAll({
        where: whereConditions,
        limit: parseInt(limit),
        offset: parseInt(offset),
        order: [[sortBy, sortOrder.toUpperCase()]],
        include: [{
          model: Contract,
          as: 'contract',
          include: [{
            model: Company,
            as: 'company',
            attributes: ['id', 'name']
          }]
        }],
        attributes: { exclude: ['updated_by'] }
      });

      res.json({
        success: true,
        data: invoices,
        pagination: {
          total: count,
          page: parseInt(page),
          limit: parseInt(limit),
          totalPages: Math.ceil(count / limit)
        }
      });
    } catch (error) {
      console.error('خطا در دریافت فاکتورها:', error);
      next(error);
    }
  },

  /**
   * دریافت یک فاکتور
   */
  getInvoiceById: async (req, res, next) => {
    try {
      const { id } = req.params;

      const invoice = await Invoice.findByPk(id, {
        include: [{
          model: Contract,
          as: 'contract',
          include: [{
            model: Company,
            as: 'company',
            attributes: { exclude: ['created_by', 'updated_by'] }
          }]
        }]
      });

      if (!invoice) {
        throw new AppError('فاکتور مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // محاسبه وضعیت پرداخت
      const invoiceData = invoice.toJSON();
      if (invoiceData.due_date) {
        const dueDate = moment(invoiceData.due_date);
        const today = moment();
        
        invoiceData.payment_status = {
          is_overdue: invoiceData.status !== 'پرداخت شده' && today.isAfter(dueDate),
          days_overdue: Math.max(0, today.diff(dueDate, 'days')),
          due_in_days: Math.max(0, dueDate.diff(today, 'days'))
        };
      }

      res.json({
        success: true,
        data: invoiceData
      });
    } catch (error) {
      console.error('خطا در دریافت فاکتور:', error);
      next(error);
    }
  },

  /**
   * ایجاد فاکتور جدید
   */
  createInvoice: async (req, res, next) => {
    try {
      const invoiceData = req.body;

      // بررسی وجود قرارداد
      const contract = await Contract.findByPk(invoiceData.contract_id);
      if (!contract) {
        throw new AppError('قرارداد مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // تولید شماره فاکتور خودکار اگر ارسال نشده
      if (!invoiceData.invoice_number) {
        const year = new Date().getFullYear();
        const month = (new Date().getMonth() + 1).toString().padStart(2, '0');
        const count = await Invoice.count({
          where: {
            created_at: {
              [Op.gte]: new Date(`${year}-01-01`),
              [Op.lt]: new Date(`${year + 1}-01-01`)
            }
          }
        });
        
        invoiceData.invoice_number = `INV-${year}-${month}-${(count + 1).toString().padStart(4, '0')}`;
      }

      // بررسی عدم تکراری بودن شماره فاکتور
      const existingInvoice = await Invoice.findOne({
        where: { invoice_number: invoiceData.invoice_number }
      });

      if (existingInvoice) {
        throw new AppError('شماره فاکتور تکراری است', 409);
      }

      // محاسبه مبلغ کل
      invoiceData.total_amount = (Number(invoiceData.amount) || 0) + 
                                (Number(invoiceData.tax_amount) || 0) - 
                                (Number(invoiceData.discount_amount) || 0);

      // ایجاد فاکتور
      const invoice = await Invoice.create({
        ...invoiceData,
        created_by: req.user?.id || 1
      });

      res.status(201).json({
        success: true,
        message: 'فاکتور با موفقیت ایجاد شد',
        data: invoice
      });
    } catch (error) {
      console.error('خطا در ایجاد فاکتور:', error);
      next(error);
    }
  },

  /**
   * به‌روزرسانی فاکتور
   */
  updateInvoice: async (req, res, next) => {
    try {
      const { id } = req.params;
      const invoiceData = req.body;

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        throw new AppError('فاکتور مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی تغییر قرارداد
      if (invoiceData.contract_id && invoiceData.contract_id !== invoice.contract_id) {
        const contract = await Contract.findByPk(invoiceData.contract_id);
        if (!contract) {
          throw new AppError('قرارداد مورد نظر یافت نشد', 404, 'NotFoundError');
        }
      }

      // بررسی عدم تکراری بودن شماره فاکتور
      if (invoiceData.invoice_number && invoiceData.invoice_number !== invoice.invoice_number) {
        const existingInvoice = await Invoice.findOne({
          where: {
            invoice_number: invoiceData.invoice_number,
            id: { [Op.ne]: id }
          }
        });

        if (existingInvoice) {
          throw new AppError('شماره فاکتور تکراری است', 409);
        }
      }

      // محاسبه مجدد مبلغ کل
      if (invoiceData.amount !== undefined || 
          invoiceData.tax_amount !== undefined || 
          invoiceData.discount_amount !== undefined) {
        
        const amount = invoiceData.amount !== undefined ? invoiceData.amount : invoice.amount;
        const taxAmount = invoiceData.tax_amount !== undefined ? invoiceData.tax_amount : invoice.tax_amount;
        const discountAmount = invoiceData.discount_amount !== undefined ? invoiceData.discount_amount : invoice.discount_amount;
        
        invoiceData.total_amount = (Number(amount) || 0) + 
                                  (Number(taxAmount) || 0) - 
                                  (Number(discountAmount) || 0);
      }

      // به‌روزرسانی فاکتور
      await invoice.update({
        ...invoiceData,
        updated_by: req.user?.id || 1
      });

      res.json({
        success: true,
        message: 'فاکتور با موفقیت به‌روزرسانی شد',
        data: invoice
      });
    } catch (error) {
      console.error('خطا در به‌روزرسانی فاکتور:', error);
      next(error);
    }
  },

  /**
   * حذف فاکتور
   */
  deleteInvoice: async (req, res, next) => {
    try {
      const { id } = req.params;

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        throw new AppError('فاکتور مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // بررسی وضعیت فاکتور
      if (invoice.status === 'پرداخت شده') {
        throw new AppError(
          'امکان حذف فاکتور پرداخت شده وجود ندارد',
          400,
          'ValidationError'
        );
      }

      await invoice.destroy();

      res.json({
        success: true,
        message: 'فاکتور با موفقیت حذف شد'
      });
    } catch (error) {
      console.error('خطا در حذف فاکتور:', error);
      next(error);
    }
  },

  /**
   * تغییر وضعیت فاکتور
   */
  changeInvoiceStatus: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { status } = req.body;

      const validStatuses = ['پیش‌نویس', 'ارسال شده', 'تایید شده', 'پرداخت شده', 'بخشی پرداخت شده', 'منقضی شده', 'لغو شده'];
      
      if (!validStatuses.includes(status)) {
        throw new AppError('وضعیت نامعتبر', 400, 'ValidationError');
      }

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        throw new AppError('فاکتور مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      // اگر وضعیت به "پرداخت شده" تغییر کند، تاریخ پرداخت را ثبت کن
      const updateData = { status };
      if (status === 'پرداخت شده' && !invoice.payment_date) {
        updateData.payment_date = new Date();
      }

      await invoice.update(updateData);

      res.json({
        success: true,
        message: `وضعیت فاکتور به "${status}" تغییر یافت`,
        data: invoice
      });
    } catch (error) {
      console.error('خطا در تغییر وضعیت فاکتور:', error);
      next(error);
    }
  },

  /**
   * ثبت پرداخت فاکتور
   */
  recordPayment: async (req, res, next) => {
    try {
      const { id } = req.params;
      const { 
        payment_amount, 
        payment_method, 
        payment_date, 
        transaction_id, 
        notes 
      } = req.body;

      const invoice = await Invoice.findByPk(id);
      if (!invoice) {
        throw new AppError('فاکتور مورد نظر یافت نشد', 404, 'NotFoundError');
      }

      const paidAmount = parseFloat(payment_amount) || 0;
      const currentTotal = parseFloat(invoice.total_amount);
      const currentlyPaid = invoice.status === 'بخشی پرداخت شده' ? (parseFloat(invoice.payment_amount) || 0) : 0;

      if (paidAmount <= 0) {
        throw new AppError('مبلغ پرداخت باید بزرگتر از صفر باشد', 400, 'ValidationError');
      }

      const newPaidAmount = currentlyPaid + paidAmount;
      let newStatus = 'بخشی پرداخت شده';
      
      if (newPaidAmount >= currentTotal) {
        newStatus = 'پرداخت شده';
      }

      // ذخیره اطلاعات پرداخت
      const paymentData = {
        status: newStatus,
        payment_date: payment_date || new Date(),
        payment_method: payment_method || 'نقدی',
        payment_amount: newPaidAmount
      };

      // به‌روزرسانی فاکتور
      await invoice.update(paymentData);

      res.json({
        success: true,
        message: 'پرداخت با موفقیت ثبت شد',
        data: {
          invoice: await Invoice.findByPk(id),
          payment_info: {
            amount_paid: paidAmount,
            total_paid: newPaidAmount,
            remaining_amount: currentTotal - newPaidAmount
          }
        }
      });
    } catch (error) {
      console.error('خطا در ثبت پرداخت:', error);
      next(error);
    }
  },

  /**
   * دریافت آمار فاکتورها
   */
  getInvoiceStats: async (req, res, next) => {
    try {
      // دریافت همه فاکتورها و محاسبات دستی
      const allInvoices = await Invoice.findAll();
      
      const totalInvoices = allInvoices.length;
      const totalAmount = allInvoices.reduce((sum, invoice) => 
        sum + (parseFloat(invoice.total_amount) || 0), 0);
      const paidAmount = allInvoices
        .filter(invoice => invoice.status === 'پرداخت شده')
        .reduce((sum, invoice) => sum + (parseFloat(invoice.total_amount) || 0), 0);
      const avgAmount = totalInvoices > 0 ? totalAmount / totalInvoices : 0;

      // آمار بر اساس وضعیت
      const statusStats = {};
      allInvoices.forEach(invoice => {
        const status = invoice.status;
        if (!statusStats[status]) {
          statusStats[status] = { count: 0, amount: 0 };
        }
        statusStats[status].count++;
        statusStats[status].amount += parseFloat(invoice.total_amount) || 0;
      });

      // فاکتورهای معوق (سررسید گذشته)
      const overdueInvoices = allInvoices
        .filter(invoice => {
          if (invoice.status === 'پرداخت شده' || invoice.status === 'لغو شده') return false;
          if (!invoice.due_date) return false;
          return moment(invoice.due_date).isBefore(moment(), 'day');
        })
        .slice(0, 10)
        .map(invoice => ({
          id: invoice.id,
          invoice_number: invoice.invoice_number,
          total_amount: invoice.total_amount,
          due_date: invoice.due_date,
          days_overdue: moment().diff(moment(invoice.due_date), 'days')
        }));

      // فاکتورهای این ماه
      const thisMonthInvoices = allInvoices.filter(invoice => 
        moment(invoice.issue_date).isSame(moment(), 'month')
      );

      res.json({
        success: true,
        data: {
          totals: {
            invoices: totalInvoices,
            total_amount: totalAmount,
            paid_amount: paidAmount,
            unpaid_amount: totalAmount - paidAmount,
            avg_amount: avgAmount
          },
          by_status: Object.entries(statusStats).map(([status, stats]) => ({
            status,
            count: stats.count,
            amount: stats.amount
          })),
          overdue: overdueInvoices,
          this_month: {
            count: thisMonthInvoices.length,
            amount: thisMonthInvoices.reduce((sum, inv) => sum + (parseFloat(inv.total_amount) || 0), 0)
          }
        }
      });
    } catch (error) {
      console.error('خطا در دریافت آمار فاکتورها:', error);
      next(error);
    }
  },

  /**
   * دریافت فاکتورهای یک قرارداد
   */
  getContractInvoices: async (req, res, next) => {
    try {
      const { contractId } = req.params;
      const { status = '' } = req.query;

      const whereConditions = { contract_id: contractId };
      
      if (status) {
        whereConditions.status = status;
      }

      const invoices = await Invoice.findAll({
        where: whereConditions,
        attributes: ['id', 'invoice_number', 'title', 'total_amount', 'status', 'issue_date', 'due_date', 'payment_date'],
        order: [['issue_date', 'DESC']]
      });

      res.json({
        success: true,
        data: invoices
      });
    } catch (error) {
      console.error('خطا در دریافت فاکتورهای قرارداد:', error);
      next(error);
    }
  },

  /**
   * دریافت گزارش فاکتورها
   */
  getInvoiceReport: async (req, res, next) => {
    try {
      const { 
        start_date, 
        end_date, 
        status, 
        contract_id
      } = req.query;

      const whereConditions = {};

      if (start_date && end_date) {
        whereConditions.issue_date = {
          [Op.between]: [start_date, end_date]
        };
      }

      if (status) {
        whereConditions.status = status;
      }

      if (contract_id) {
        whereConditions.contract_id = contract_id;
      }

      const invoices = await Invoice.findAll({
        where: whereConditions,
        include: [{
          model: Contract,
          as: 'contract',
          include: [{
            model: Company,
            as: 'company',
            attributes: ['id', 'name', 'national_id']
          }]
        }],
        order: [['issue_date', 'DESC']]
      });

      // محاسبه جمع‌های گزارش
      const reportSummary = {
        total_invoices: invoices.length,
        total_amount: invoices.reduce((sum, inv) => sum + parseFloat(inv.total_amount), 0),
        paid_amount: invoices
          .filter(inv => inv.status === 'پرداخت شده')
          .reduce((sum, inv) => sum + parseFloat(inv.total_amount), 0),
        overdue_amount: invoices
          .filter(inv => inv.status !== 'پرداخت شده' && 
                  moment(inv.due_date).isBefore(moment(), 'day'))
          .reduce((sum, inv) => sum + parseFloat(inv.total_amount), 0)
      };

      res.json({
        success: true,
        data: {
          summary: reportSummary,
          invoices
        }
      });
    } catch (error) {
      console.error('خطا در دریافت گزارش فاکتورها:', error);
      next(error);
    }
  },

  /**
   * دریافت یادآور فاکتورهای سررسید نزدیک
   */
  getUpcomingDueInvoices: async (req, res, next) => {
    try {
      const { days = 7 } = req.query;

      const allInvoices = await Invoice.findAll({
        where: {
          status: { [Op.notIn]: ['پرداخت شده', 'لغو شده'] }
        },
        include: [{
          model: Contract,
          as: 'contract',
          include: [{
            model: Company,
            as: 'company',
            attributes: ['id', 'name', 'contact_person', 'contact_person_phone', 'email']
          }]
        }],
        attributes: ['id', 'invoice_number', 'title', 'total_amount', 'due_date']
      });

      const upcomingInvoices = allInvoices
        .filter(invoice => {
          if (!invoice.due_date) return false;
          const daysUntilDue = moment(invoice.due_date).diff(moment(), 'days');
          return daysUntilDue >= 0 && daysUntilDue <= parseInt(days);
        })
        .sort((a, b) => moment(a.due_date).diff(moment(b.due_date)))
        .map(invoice => ({
          ...invoice.toJSON(),
          days_until_due: moment(invoice.due_date).diff(moment(), 'days')
        }));

      res.json({
        success: true,
        data: upcomingInvoices
      });
    } catch (error) {
      console.error('خطا در دریافت یادآور فاکتورها:', error);
      next(error);
    }
  }
};

module.exports = invoiceController;