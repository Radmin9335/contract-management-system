// /backend/src/routes/invoiceRoutes.js
const express = require('express');
const router = express.Router();
const invoiceController = require('../controllers/invoiceController');
const authMiddleware = require('../middleware/auth');
const Joi = require('joi');
const { validateRequest } = authMiddleware;

// تعریف validation schemas
const invoiceSchema = Joi.object({
  invoice_number: Joi.string().max(50).optional(),
  contract_id: Joi.number().integer().required().messages({
    'number.base': 'شناسه قرارداد الزامی است'
  }),
  title: Joi.string().min(3).max(255).required().messages({
    'string.empty': 'عنوان فاکتور الزامی است',
    'string.min': 'عنوان فاکتور باید حداقل ۳ حرف باشد'
  }),
  description: Joi.string().optional(),
  amount: Joi.number().min(0).required().messages({
    'number.base': 'مبلغ فاکتور الزامی است',
    'number.min': 'مبلغ فاکتور نمی‌تواند منفی باشد'
  }),
  tax_amount: Joi.number().min(0).optional().default(0),
  discount_amount: Joi.number().min(0).optional().default(0),
  currency: Joi.string().valid('تومان', 'ریال', 'دلار', 'یورو').default('تومان'),
  issue_date: Joi.date().default(() => new Date()),
  due_date: Joi.date().required().greater(Joi.ref('issue_date')).messages({
    'date.base': 'تاریخ سررسید الزامی است',
    'date.greater': 'تاریخ سررسید باید بعد از تاریخ صدور باشد'
  }),
  status: Joi.string().valid(
    'پیش‌نویس', 'ارسال شده', 'تایید شده', 'پرداخت شده', 'بخشی پرداخت شده', 'منقضی شده', 'لغو شده'
  ).default('پیش‌نویس'),
  items: Joi.array().items(
    Joi.object({
      description: Joi.string().required(),
      quantity: Joi.number().required(),
      unit_price: Joi.number().required(),
      total: Joi.number().required()
    })
  ).optional(),
  notes: Joi.string().optional(),
  attachments: Joi.array().items(Joi.string()).optional(),
  is_recurring: Joi.boolean().default(false),
  recurring_interval: Joi.string().valid('هفتگی', 'ماهانه', 'سه‌ماهه', 'سالانه').optional(),
  recurring_end_date: Joi.date().optional()
});

const updateInvoiceSchema = invoiceSchema.keys({
  title: Joi.string().min(3).max(255).optional(),
  contract_id: Joi.number().integer().optional(),
  amount: Joi.number().min(0).optional(),
  due_date: Joi.date().optional()
});

const changeStatusSchema = Joi.object({
  status: Joi.string().valid(
    'پیش‌نویس', 'ارسال شده', 'تایید شده', 'پرداخت شده', 'بخشی پرداخت شده', 'منقضی شده', 'لغو شده'
  ).required()
});

const paymentSchema = Joi.object({
  payment_amount: Joi.number().min(0.01).required().messages({
    'number.base': 'مبلغ پرداخت الزامی است',
    'number.min': 'مبلغ پرداخت باید بزرگتر از صفر باشد'
  }),
  payment_method: Joi.string().valid('نقدی', 'کارت', 'چک', 'حواله', 'آنلاین', 'سایر').default('نقدی'),
  payment_date: Joi.date().default(() => new Date()),
  transaction_id: Joi.string().optional(),
  notes: Joi.string().optional()
});

/**
 * @route   GET /api/invoices
 * @desc    دریافت لیست فاکتورها
 * @access  عمومی
 */
router.get('/', invoiceController.getAllInvoices);

/**
 * @route   GET /api/invoices/stats
 * @desc    دریافت آمار فاکتورها
 * @access  عمومی
 */
router.get('/stats', invoiceController.getInvoiceStats);

/**
 * @route   GET /api/invoices/upcoming
 * @desc    دریافت یادآور فاکتورهای سررسید نزدیک
 * @access  عمومی
 */
router.get('/upcoming', invoiceController.getUpcomingDueInvoices);

/**
 * @route   GET /api/invoices/report
 * @desc    دریافت گزارش فاکتورها
 * @access  خصوصی
 */
router.get(
  '/report',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  invoiceController.getInvoiceReport
);

/**
 * @route   GET /api/invoices/:id
 * @desc    دریافت یک فاکتور
 * @access  عمومی
 */
router.get('/:id', invoiceController.getInvoiceById);

/**
 * @route   POST /api/invoices
 * @desc    ایجاد فاکتور جدید
 * @access  خصوصی
 */
router.post(
  '/',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(invoiceSchema),
  invoiceController.createInvoice
);

/**
 * @route   PUT /api/invoices/:id
 * @desc    به‌روزرسانی فاکتور
 * @access  خصوصی
 */
router.put(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(updateInvoiceSchema),
  invoiceController.updateInvoice
);

/**
 * @route   DELETE /api/invoices/:id
 * @desc    حذف فاکتور
 * @access  خصوصی
 */
router.delete(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  invoiceController.deleteInvoice
);

/**
 * @route   PATCH /api/invoices/:id/status
 * @desc    تغییر وضعیت فاکتور
 * @access  خصوصی
 */
router.patch(
  '/:id/status',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(changeStatusSchema),
  invoiceController.changeInvoiceStatus
);

/**
 * @route   POST /api/invoices/:id/payment
 * @desc    ثبت پرداخت فاکتور
 * @access  خصوصی
 */
router.post(
  '/:id/payment',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(paymentSchema),
  invoiceController.recordPayment
);

/**
 * @route   GET /api/contracts/:contractId/invoices
 * @desc    دریافت فاکتورهای یک قرارداد
 * @access  عمومی
 */
router.get('/contract/:contractId', invoiceController.getContractInvoices);

module.exports = router;