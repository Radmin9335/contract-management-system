// src/pages/Login/index.jsx
import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import Card from '../../components/common/Card';
import './Login.css';

const Login = () => {
  const navigate = useNavigate();
  const [formData, setFormData] = useState({
    username: '',
    password: '',
    rememberMe: false
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [logoError, setLogoError] = useState(false);

  const handleInputChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    // پاک کردن خطا هنگام تایپ
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = 'نام کاربری الزامی است';
    }
    
    if (!formData.password) {
      newErrors.password = 'رمز عبور الزامی است';
    } else if (formData.password.length < 6) {
      newErrors.password = 'رمز عبور باید حداقل ۶ کاراکتر باشد';
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;
    
    setLoading(true);
    
    try {
      // در حالت واقعی، اینجا API call برای لاگین
      // برای نمایش، ۱.۵ ثانیه delay می‌گذاریم
      await new Promise(resolve => setTimeout(resolve, 1500));
      
      // ذخیره اطلاعات در localStorage
      localStorage.setItem('isAuthenticated', 'true');
      localStorage.setItem('user', JSON.stringify({
        username: formData.username,
        name: 'مدیر سیستم'
      }));
      
      // هدایت به داشبورد
      navigate('/dashboard');
      
    } catch (error) {
      console.error('Login error:', error);
      setErrors({ 
        submit: 'نام کاربری یا رمز عبور اشتباه است' 
      });
    } finally {
      setLoading(false);
    }
  };

  const handleForgotPassword = () => {
    alert('بازیابی رمز عبور - در حالت واقعی اینجا فرم بازیابی نمایش داده می‌شود');
  };

  const handleDemoLogin = () => {
    setFormData({
      username: 'demo@company.com',
      password: 'demo123',
      rememberMe: true
    });
  };

  return (
    <div className="login-page">
      {/* Background Design */}
      <div className="login-background">
        <div className="bg-shape bg-shape-1"></div>
        <div className="bg-shape bg-shape-2"></div>
        <div className="bg-shape bg-shape-3"></div>
      </div>
      
      <div className="login-container">
        {/* لوگو و عنوان */}
        <div className="login-header">
          <div className="company-logo">
            {!logoError ? (
              <img 
                src="/images/company-logo.png"
                alt="لوگو شرکت"
                className="logo-image"
                onError={() => setLogoError(true)}
              />
            ) : (
              <div className="logo-fallback">
                <div className="logo-icon">🏢</div>
                <span className="logo-text">شرکت شما</span>
              </div>
            )}
          </div>
          
          <div className="welcome-text">
            <h1>خوش آمدید</h1>
            <p>لطفاً برای ورود به حساب کاربری خود، اطلاعات زیر را وارد کنید</p>
          </div>
        </div>

        {/* فرم لاگین */}
        <Card className="login-card">
          <Card.Body>
            <form onSubmit={handleSubmit} className="login-form">
              <div className="form-header">
                <h2>ورود به سیستم</h2>
                <p>مدیریت قراردادها و شرکت‌ها</p>
              </div>
              
              {errors.submit && (
                <div className="error-message submit-error">
                  <span className="error-icon">⚠️</span>
                  {errors.submit}
                </div>
              )}
              
              <div className="form-inputs">
                <Input
                  label="نام کاربری یا ایمیل"
                  name="username"
                  type="text"
                  value={formData.username}
                  onChange={handleInputChange}
                  placeholder="example@company.com"
                  error={errors.username}
                  fullWidth
                  disabled={loading}
                  prefixIcon="👤"
                  autoFocus
                />
                
                <Input
                  label="رمز عبور"
                  name="password"
                  type={showPassword ? "text" : "password"}
                  value={formData.password}
                  onChange={handleInputChange}
                  placeholder="رمز عبور خود را وارد کنید"
                  error={errors.password}
                  fullWidth
                  disabled={loading}
                  prefixIcon="🔒"
                  suffixIcon={
                    <button
                      type="button"
                      className="password-toggle"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? '🙈' : '👁️'}
                    </button>
                  }
                />
                
                <div className="form-options">
                  <label className="checkbox-container">
                    <input
                      type="checkbox"
                      name="rememberMe"
                      checked={formData.rememberMe}
                      onChange={handleInputChange}
                      disabled={loading}
                    />
                    <span className="checkmark"></span>
                    <span className="checkbox-label">مرا به خاطر بسپار</span>
                  </label>
                  
                  <button
                    type="button"
                    className="forgot-password-link"
                    onClick={handleForgotPassword}
                    disabled={loading}
                  >
                    رمز عبور را فراموش کرده‌اید؟
                  </button>
                </div>
              </div>
              
              <div className="form-actions">
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  disabled={loading}
                  fullWidth
                  size="large"
                >
                  {loading ? 'در حال ورود...' : 'ورود به سیستم'}
                </Button>
                
                <div className="divider">
                  <span className="divider-line"></span>
                  <span className="divider-text">یا</span>
                  <span className="divider-line"></span>
                </div>
                
                <Button
                  type="button"
                  variant="outline"
                  onClick={handleDemoLogin}
                  disabled={loading}
                  fullWidth
                >
                  ورود با حساب دمو
                </Button>
              </div>
              
              <div className="form-footer">
                <p className="terms-text">
                  با ورود به سیستم، با <a href="/terms">قوانین و مقررات</a> موافقت می‌کنید
                </p>
                
                <div className="support-info">
                  <span className="support-icon">💬</span>
                  <span>نیاز به راهنمایی دارید؟ </span>
                  <a href="tel:02112345678">09133756174</a>
                </div>
              </div>
            </form>
          </Card.Body>
        </Card>

        {/* اطلاعات نسخه */}
        <div className="version-info">
          <p>نسخه ۱.۰.۰ | © {new Date().getFullYear()} شرکت شما - کلیه حقوق محفوظ است</p>
        </div>
      </div>
    </div>
  );
};

export default Login;