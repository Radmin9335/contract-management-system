// /backend/src/middleware/errorHandler.js

/**
 * Middleware برای مدیریت خطاها
 */
const errorHandler = (err, req, res, next) => {
  console.error('❌ خطا:', err);

  // خطای اعتبارسنجی Sequelize
  if (err.name === 'SequelizeValidationError') {
    const errors = err.errors.map(error => ({
      field: error.path,
      message: error.message
    }));
    
    return res.status(422).json({
      success: false,
      message: 'خطای اعتبارسنجی',
      errors
    });
  }

  // خطای کلید تکراری
  if (err.name === 'SequelizeUniqueConstraintError') {
    const errors = err.errors.map(error => ({
      field: error.path,
      message: 'این مقدار قبلاً ثبت شده است'
    }));
    
    return res.status(409).json({
      success: false,
      message: 'مقدار تکراری',
      errors
    });
  }

  // خطای اتصال به دیتابیس
  if (err.name === 'SequelizeConnectionError') {
    return res.status(503).json({
      success: false,
      message: 'خطا در اتصال به دیتابیس',
      error: 'DATABASE_CONNECTION_ERROR'
    });
  }

  // خطای پیدا نکردن رکورد
  if (err.name === 'NotFoundError') {
    return res.status(404).json({
      success: false,
      message: err.message || 'منبع مورد نظر یافت نشد'
    });
  }

  // خطای احراز هویت
  if (err.name === 'UnauthorizedError') {
    return res.status(401).json({
      success: false,
      message: 'دسترسی غیرمجاز',
      error: 'UNAUTHORIZED'
    });
  }

  // خطای اعتبارسنجی ورودی
  if (err.name === 'ValidationError') {
    return res.status(400).json({
      success: false,
      message: 'داده‌های ورودی نامعتبر',
      errors: err.errors
    });
  }

  // خطای پیش‌فرض
  res.status(err.status || 500).json({
    success: false,
    message: err.message || 'خطای داخلی سرور',
    error: process.env.NODE_ENV === 'development' ? err.stack : undefined
  });
};

/**
 * Middleware برای 404
 */
const notFoundHandler = (req, res, next) => {
  const error = new Error('مسیر مورد نظر یافت نشد');
  error.status = 404;
  error.name = 'NotFoundError';
  next(error);
};

/**
 * کلاس خطای سفارشی
 */
class AppError extends Error {
  constructor(message, status = 500, name = 'AppError') {
    super(message);
    this.status = status;
    this.name = name;
  }
}

module.exports = {
  errorHandler,
  notFoundHandler,
  AppError
};