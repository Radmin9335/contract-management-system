import { useState, useCallback } from 'react';

const useForm = (initialValues = {}, validators = {}, options = {}) => {
  const {
    validateOnChange = true,
    validateOnBlur = true,
    onSubmit: externalOnSubmit,
  } = options;

  const [values, setValues] = useState(initialValues);
  const [errors, setErrors] = useState({});
  const [touched, setTouched] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitCount, setSubmitCount] = useState(0);

  // اعتبارسنجی یک فیلد
  const validateField = useCallback((name, value) => {
    if (!validators[name]) return null;

    const validator = validators[name];
    let error = null;

    if (typeof validator === 'function') {
      error = validator(value, values);
    } else if (validator.required && !value) {
      error = validator.message || 'این فیلد الزامی است';
    } else if (validator.pattern && !validator.pattern.test(value)) {
      error = validator.message || 'فرمت وارد شده صحیح نیست';
    } else if (validator.minLength && value.length < validator.minLength) {
      error = validator.message || `حداقل ${validator.minLength} کاراکتر نیاز است`;
    } else if (validator.maxLength && value.length > validator.maxLength) {
      error = validator.message || `حداکثر ${validator.maxLength} کاراکتر مجاز است`;
    } else if (validator.min && Number(value) < validator.min) {
      error = validator.message || `حداقل مقدار ${validator.min} است`;
    } else if (validator.max && Number(value) > validator.max) {
      error = validator.message || `حداکثر مقدار ${validator.max} است`;
    } else if (validator.validate && typeof validator.validate === 'function') {
      error = validator.validate(value, values);
    }

    return error;
  }, [validators, values]);

  // اعتبارسنجی همه فیلدها
  const validateForm = useCallback(() => {
    const newErrors = {};
    
    Object.keys(validators).forEach(name => {
      const error = validateField(name, values[name]);
      if (error) {
        newErrors[name] = error;
      }
    });

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  }, [validators, values, validateField]);

  // تغییر مقدار فیلد
  const handleChange = useCallback((name, value) => {
    setValues(prev => ({
      ...prev,
      [name]: value,
    }));

    if (validateOnChange) {
      const error = validateField(name, value);
      setErrors(prev => ({
        ...prev,
        [name]: error,
      }));
    }

    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));
  }, [validateOnChange, validateField]);

  // تابع تغییر برای رویدادهای onChange استاندارد
  const onChange = useCallback((event) => {
    const { name, value, type, checked } = event.target;
    const finalValue = type === 'checkbox' ? checked : value;
    handleChange(name, finalValue);
  }, [handleChange]);

  // تابع blur
  const onBlur = useCallback((event) => {
    const { name, value } = event.target;
    
    setTouched(prev => ({
      ...prev,
      [name]: true,
    }));

    if (validateOnBlur) {
      const error = validateField(name, value);
      setErrors(prev => ({
        ...prev,
        [name]: error,
      }));
    }
  }, [validateOnBlur, validateField]);

  // ریست فرم
  const resetForm = useCallback((newValues = initialValues) => {
    setValues(newValues);
    setErrors({});
    setTouched({});
    setIsSubmitting(false);
    setSubmitCount(0);
  }, [initialValues]);

  // ثبت فرم
  const handleSubmit = useCallback(async (event) => {
    if (event && event.preventDefault) {
      event.preventDefault();
    }

    setIsSubmitting(true);
    setSubmitCount(prev => prev + 1);

    // اعتبارسنجی همه فیلدها
    const isValid = validateForm();
    
    if (!isValid) {
      setIsSubmitting(false);
      return { success: false, errors };
    }

    try {
      let result;
      
      if (externalOnSubmit) {
        result = await externalOnSubmit(values, {
          resetForm: () => resetForm(initialValues),
          setErrors,
          setValues,
        });
      }

      setIsSubmitting(false);
      return { success: true, data: result };
    } catch (error) {
      setIsSubmitting(false);
      
      // خطاهای سرور
      if (error.response?.data?.errors) {
        setErrors(error.response.data.errors);
      } else {
        setErrors({ 
          form: error.message || 'خطایی در ارسال فرم رخ داده است' 
        });
      }
      
      return { success: false, error };
    }
  }, [validateForm, externalOnSubmit, values, errors, resetForm, initialValues]);

  // تنظیم مقدار دستی
  const setFieldValue = useCallback((name, value) => {
    handleChange(name, value);
  }, [handleChange]);

  // تنظیم خطای دستی
  const setFieldError = useCallback((name, error) => {
    setErrors(prev => ({
      ...prev,
      [name]: error,
    }));
  }, []);

  return {
    values,
    errors,
    touched,
    isSubmitting,
    submitCount,
    isValid: Object.keys(errors).length === 0,
    isDirty: JSON.stringify(values) !== JSON.stringify(initialValues),
    handleChange,
    onChange,
    onBlur,
    handleSubmit,
    resetForm,
    validateForm,
    setValues,
    setErrors,
    setTouched,
    setFieldValue,
    setFieldError,
    
    // helper برای استفاده راحت‌تر
    getFieldProps: (name) => ({
      name,
      value: values[name] || '',
      onChange,
      onBlur,
      error: touched[name] ? errors[name] : null,
    }),
  };
};

// helper برای ساخت validators
export const createValidators = (config) => {
  const validators = {};

  Object.keys(config).forEach(field => {
    const rules = config[field];
    
    if (typeof rules === 'function') {
      validators[field] = rules;
    } else if (Array.isArray(rules)) {
      validators[field] = (value) => {
        for (const rule of rules) {
          if (rule.required && !value) {
            return rule.message || 'این فیلد الزامی است';
          }
          if (rule.pattern && !rule.pattern.test(value)) {
            return rule.message || 'فرمت وارد شده صحیح نیست';
          }
          if (rule.minLength && value.length < rule.minLength) {
            return rule.message || `حداقل ${rule.minLength} کاراکتر نیاز است`;
          }
          if (rule.maxLength && value.length > rule.maxLength) {
            return rule.message || `حداکثر ${rule.maxLength} کاراکتر مجاز است`;
          }
          if (rule.min && Number(value) < rule.min) {
            return rule.message || `حداقل مقدار ${rule.min} است`;
          }
          if (rule.max && Number(value) > rule.max) {
            return rule.message || `حداکثر مقدار ${rule.max} است`;
          }
          if (rule.validate && typeof rule.validate === 'function') {
            const error = rule.validate(value);
            if (error) return error;
          }
        }
        return null;
      };
    }
  });

  return validators;
};

export default useForm;