// /backend/src/routes/contractRoutes.js
const express = require('express');
const router = express.Router();
const contractController = require('../controllers/contractController');
const authMiddleware = require('../middleware/auth');
const Joi = require('joi');
const { validateRequest } = authMiddleware;

// تعریف validation schemas
const contractSchema = Joi.object({
  contract_number: Joi.string().max(50).optional(),
  title: Joi.string().min(3).max(255).required().messages({
    'string.empty': 'عنوان قرارداد الزامی است',
    'string.min': 'عنوان قرارداد باید حداقل ۳ حرف باشد',
    'string.max': 'عنوان قرارداد نمی‌تواند بیشتر از ۲۵۵ حرف باشد'
  }),
  description: Joi.string().optional(),
  company_id: Joi.number().integer().required().messages({
    'number.base': 'شناسه شرکت الزامی است'
  }),
  amount: Joi.number().min(0).required().messages({
    'number.base': 'مبلغ قرارداد الزامی است',
    'number.min': 'مبلغ قرارداد نمی‌تواند منفی باشد'
  }),
  currency: Joi.string().valid('تومان', 'ریال', 'دلار', 'یورو').default('تومان'),
  start_date: Joi.date().required().messages({
    'date.base': 'تاریخ شروع الزامی است'
  }),
  end_date: Joi.date().optional().greater(Joi.ref('start_date')).messages({
    'date.greater': 'تاریخ پایان باید بعد از تاریخ شروع باشد'
  }),
  status: Joi.string().valid(
    'پیش‌نویس', 'در انتظار تایید', 'فعال', 'معلق', 'منقضی', 'لغو شده', 'پایان یافته'
  ).default('پیش‌نویس'),
  type: Joi.string().valid('فروش', 'خدمات', 'مشاوره', 'اجاره', 'همکاری', 'سایر').default('خدمات'),
  payment_type: Joi.string().valid('یکجا', 'اقساطی', 'پیش‌پرداخت', 'موکول به تحویل').default('اقساطی'),
  payment_schedule: Joi.array().items(
    Joi.object({
      installment: Joi.number().required(),
      amount: Joi.number().required(),
      due_date: Joi.date().required()
    })
  ).optional(),
  terms_and_conditions: Joi.string().optional(),
  attachments: Joi.array().items(Joi.string()).optional(),
  tags: Joi.array().items(Joi.string()).optional()
});

const updateContractSchema = contractSchema.keys({
  title: Joi.string().min(3).max(255).optional(),
  company_id: Joi.number().integer().optional(),
  amount: Joi.number().min(0).optional(),
  start_date: Joi.date().optional()
});

const changeStatusSchema = Joi.object({
  status: Joi.string().valid(
    'پیش‌نویس', 'در انتظار تایید', 'فعال', 'معلق', 'منقضی', 'لغو شده', 'پایان یافته'
  ).required()
});

/**
 * @route   GET /api/contracts
 * @desc    دریافت لیست قراردادها
 * @access  عمومی
 */
router.get('/', contractController.getAllContracts);

/**
 * @route   GET /api/contracts/search
 * @desc    جستجوی سریع قراردادها
 * @access  عمومی
 */
router.get('/search', contractController.searchContracts);

/**
 * @route   GET /api/contracts/stats
 * @desc    دریافت آمار قراردادها
 * @access  عمومی
 */
router.get('/stats', contractController.getContractStats);

/**
 * @route   GET /api/contracts/report
 * @desc    دریافت گزارش قراردادها
 * @access  خصوصی
 */
router.get(
  '/report',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  contractController.getContractReport
);

/**
 * @route   GET /api/contracts/:id
 * @desc    دریافت یک قرارداد
 * @access  عمومی
 */
router.get('/:id', contractController.getContractById);

/**
 * @route   POST /api/contracts
 * @desc    ایجاد قرارداد جدید
 * @access  خصوصی
 */
router.post(
  '/',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(contractSchema),
  contractController.createContract
);

/**
 * @route   PUT /api/contracts/:id
 * @desc    به‌روزرسانی قرارداد
 * @access  خصوصی
 */
router.put(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(updateContractSchema),
  contractController.updateContract
);

/**
 * @route   DELETE /api/contracts/:id
 * @desc    حذف قرارداد
 * @access  خصوصی
 */
router.delete(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  contractController.deleteContract
);

/**
 * @route   PATCH /api/contracts/:id/status
 * @desc    تغییر وضعیت قرارداد
 * @access  خصوصی
 */
router.patch(
  '/:id/status',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(changeStatusSchema),
  contractController.changeContractStatus
);

module.exports = router;