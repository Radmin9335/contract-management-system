// /backend/src/middleware/auth.js

/**
 * Middleware برای احراز هویت
 * (فعلاً ساده، بعداً کامل می‌شود)
 */
const authMiddleware = {
  /**
   * بررسی وجود توکن (برای آینده)
   */
  authenticate: (req, res, next) => {
    // فعلاً همه درخواست‌ها مجاز هستند
    // بعداً JWT اضافه می‌شود
    next();
  },

  /**
   * بررسی دسترسی ادمین (برای آینده)
   */
  isAdmin: (req, res, next) => {
    // فعلاً همه مجاز هستند
    next();
  },

  /**
   * Middleware برای دریافت کاربر از توکن
   */
  getUser: (req, res, next) => {
    // در حالت فعلی، یک کاربر پیش‌فرض می‌گذاریم
    req.user = {
      id: 1,
      username: 'admin',
      email: 'admin@company.com',
      role: 'admin'
    };
    next();
  },

  /**
   * اعتبارسنجی درخواست
   */
  validateRequest: (schema) => {
    return (req, res, next) => {
      try {
        const { error, value } = schema.validate(req.body, {
          abortEarly: false,
          stripUnknown: true
        });

        if (error) {
          const errors = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));

          return res.status(400).json({
            success: false,
            message: 'خطای اعتبارسنجی',
            errors
          });
        }

        req.validatedData = value;
        next();
      } catch (validationError) {
        next(validationError);
      }
    };
  },

  /**
   * اعتبارسنجی پارامترهای URL
   */
  validateParams: (schema) => {
    return (req, res, next) => {
      try {
        const { error, value } = schema.validate(req.params, {
          abortEarly: false
        });

        if (error) {
          const errors = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));

          return res.status(400).json({
            success: false,
            message: 'پارامترهای URL نامعتبر',
            errors
          });
        }

        req.validatedParams = value;
        next();
      } catch (validationError) {
        next(validationError);
      }
    };
  },

  /**
   * اعتبارسنجی Query String
   */
  validateQuery: (schema) => {
    return (req, res, next) => {
      try {
        const { error, value } = schema.validate(req.query, {
          abortEarly: false,
          convert: true
        });

        if (error) {
          const errors = error.details.map(detail => ({
            field: detail.path.join('.'),
            message: detail.message
          }));

          return res.status(400).json({
            success: false,
            message: 'پارامترهای جستجو نامعتبر',
            errors
          });
        }

        req.validatedQuery = value;
        next();
      } catch (validationError) {
        next(validationError);
      }
    };
  }
};

module.exports = authMiddleware;