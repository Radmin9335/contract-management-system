// /backend/src/routes/companyRoutes.js
const express = require('express');
const router = express.Router();
const companyController = require('../controllers/companyController');
const contractController = require('../controllers/contractController'); // اضافه کردن این خط
const authMiddleware = require('../middleware/auth');
const Joi = require('joi');
const { validateRequest } = authMiddleware;

// تعریف validation schemas
const companySchema = Joi.object({
  name: Joi.string().min(2).max(255).required().messages({
    'string.empty': 'نام شرکت الزامی است',
    'string.min': 'نام شرکت باید حداقل ۲ حرف باشد',
    'string.max': 'نام شرکت نمی‌تواند بیشتر از ۲۵۵ حرف باشد'
  }),
  type: Joi.string().valid('دولتی', 'خصوصی', 'استارتاپ', 'خیریه').default('خصوصی'),
  registration_number: Joi.string().max(50).optional(),
  national_id: Joi.string().pattern(/^\d{11}$/).optional().messages({
    'string.pattern.base': 'شناسه ملی باید ۱۱ رقم باشد'
  }),
  economic_code: Joi.string().max(12).optional(),
  address: Joi.string().optional(),
  phone: Joi.string().max(20).optional(),
  email: Joi.string().email().optional().messages({
    'string.email': 'ایمیل معتبر نیست'
  }),
  website: Joi.string().uri().optional().messages({
    'string.uri': 'آدرس وبسایت معتبر نیست'
  }),
  contact_person: Joi.string().max(100).optional(),
  contact_person_phone: Joi.string().max(20).optional(),
  contact_person_email: Joi.string().email().optional(),
  description: Joi.string().optional(),
  status: Joi.string().valid('فعال', 'غیرفعال', 'معلق').default('فعال'),
  logo_url: Joi.string().uri().optional()
});

const updateCompanySchema = companySchema.keys({
  name: Joi.string().min(2).max(255).optional(),
  national_id: Joi.string().pattern(/^\d{11}$/).optional().allow(null, '')
});

/**
 * @route   GET /api/companies
 * @desc    دریافت لیست شرکت‌ها
 * @access  عمومی
 */
router.get('/', companyController.getAllCompanies);

/**
 * @route   GET /api/companies/search
 * @desc    جستجوی سریع شرکت‌ها
 * @access  عمومی
 */
router.get('/search', companyController.searchCompanies);

/**
 * @route   GET /api/companies/stats
 * @desc    دریافت آمار شرکت‌ها
 * @access  عمومی
 */
router.get('/stats', companyController.getCompanyStats);

/**
 * @route   GET /api/companies/:id
 * @desc    دریافت یک شرکت
 * @access  عمومی
 */
router.get('/:id', companyController.getCompanyById);

/**
 * @route   POST /api/companies
 * @desc    ایجاد شرکت جدید
 * @access  خصوصی
 */
router.post(
  '/',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(companySchema),
  companyController.createCompany
);

/**
 * @route   PUT /api/companies/:id
 * @desc    به‌روزرسانی شرکت
 * @access  خصوصی
 */
router.put(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  validateRequest(updateCompanySchema),
  companyController.updateCompany
);

/**
 * @route   DELETE /api/companies/:id
 * @desc    حذف شرکت
 * @access  خصوصی
 */
router.delete(
  '/:id',
  authMiddleware.authenticate,
  authMiddleware.getUser,
  companyController.deleteCompany
);

// این خط را حذف یا اصلاح کنید:
// router.get('/:companyId/contracts', companyController.getCompanyContracts);

// یا بهتر است این روت را حذف کنید چون تابع getCompanyContracts در contractController است:
// برای دریافت قراردادهای یک شرکت، می‌توانید از این روت استفاده کنید:
// GET /api/contracts?company_id=:companyId

module.exports = router;