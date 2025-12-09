// src/components/layout/Header/Header.jsx
import React, { useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import './Header.css';

const Header = ({ sidebarOpen, toggleSidebar }) => {
  const location = useLocation();
  const navigate = useNavigate();
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [logoError, setLogoError] = useState(false);
  
  // چند مسیر مختلف را تست می‌کنیم
  const logoPaths = [
    '/images/company-logo.png',      // حالت اصلی
    './images/company-logo.png',     // حالت نسبی
    'images/company-logo.png',       // حالت ساده
    'company-logo.png',              // حالت مستقیم
  ];
  
  const [currentLogoIndex, setCurrentLogoIndex] = useState(0);

  // تشخیص عنوان صفحه
  const getPageTitle = () => {
    switch(location.pathname) {
      case '/contracts': return 'مدیریت قراردادها';
      case '/products': return 'مدیریت محصولات';
      case '/companies': return 'مدیریت شرکت‌ها';
      case '/invoices': return 'مدیریت فاکتورها';
      case '/customers': return 'مدیریت مشتریان';
      case '/reports': return 'گزارشات';
      case '/settings': return 'تنظیمات';
      case '/profile': return 'پروفایل کاربر';
      default: return '';
    }
  };

  const handleLogoError = (e) => {
    console.error(`❌ خطا در بارگذاری لوگو از مسیر: ${logoPaths[currentLogoIndex]}`);
    
    // مسیر بعدی را تست کن
    if (currentLogoIndex < logoPaths.length - 1) {
      setCurrentLogoIndex(currentLogoIndex + 1);
      setLogoError(false);
    } else {
      setLogoError(true);
      console.error('❌ همه مسیرها تست شدند و موفق نبودند!');
    }
  };

  const handleLogoLoad = () => {
    console.log(`✅ لوگو با موفقیت لود شد از: ${logoPaths[currentLogoIndex]}`);
  };

  const handleNewProfile = () => {
    navigate('/profile/new');
    setShowProfileMenu(false);
  };

  const handleMyProfile = () => {
    navigate('/profile');
    setShowProfileMenu(false);
  };

  const handleSettings = () => {
    navigate('/settings');
    setShowProfileMenu(false);
  };

  const handleLogout = () => {
    if (window.confirm('آیا مطمئن هستید که می‌خواهید خارج شوید؟')) {
      navigate('/login');
    }
    setShowProfileMenu(false);
  };

  return (
    <header className="main-header">
      <div className="header-content">
        {/* بخش چپ: فقط دکمه منو */}
        <div className="header-left">
          <button 
            className="menu-button"
            onClick={toggleSidebar}
            aria-label={sidebarOpen ? "بستن منو" : "باز کردن منو"}
          >
            <div className="hamburger">
              <span></span>
              <span></span>
              <span></span>
            </div>
          </button>
        </div>

        {/* بخش وسط: لوگو شرکت */}
        <div className="header-center">
          <div className="company-logo-center">
            {!logoError ? (
              <img 
                src={logoPaths[currentLogoIndex]}
                alt="لوگو شرکت"
                className="logo-image-center"
                onError={handleLogoError}
                onLoad={handleLogoLoad}
                style={{ 
                  border: '2px solid #e2e8f0',
                  borderRadius: '8px',
                  boxShadow: '0 4px 12px rgba(0, 0, 0, 0.1)'
                }}
              />
            ) : (
              <div className="logo-fallback-center">
                <span className="logo-text-center">شرکت شما</span>
                <div style={{
                  fontSize: '10px',
                  color: '#666',
                  marginTop: '4px',
                  textAlign: 'center'
                }}>
                  مسیر تست شده: {logoPaths.join(', ')}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* بخش راست: عنوان صفحه + منوی کاربر */}
        <div className="header-right">
          {/* عنوان صفحه در سمت راست */}
          {getPageTitle() && (
            <div className="page-title-container">
              <h1 className="page-title">{getPageTitle()}</h1>
            </div>
          )}
          
          {/* منوی کاربر */}
          <div className={`user-menu-wrapper ${showProfileMenu ? 'active' : ''}`}>
            <button 
              className="user-profile-btn"
              onClick={() => setShowProfileMenu(!showProfileMenu)}
            >
              <div className="avatar">
                <div className="avatar-fallback">
                  👤
                </div>
              </div>
              <div className="user-info">
                <span className="user-name">مدیر سیستم</span>
                <span className="user-role">مدیر ارشد</span>
              </div>
              <span className="dropdown-arrow">▼</span>
            </button>
            
            {/* Dropdown منوی کاربر */}
            {showProfileMenu && (
              <div className="user-dropdown">
                <div className="dropdown-header">
                  <div className="dropdown-avatar">
                    <div className="avatar large">
                      <div className="avatar-fallback">👤</div>
                    </div>
                  </div>
                  <div className="dropdown-user-info">
                    <span className="dropdown-name">مدیر سیستم</span>
                    <span className="dropdown-email">admin@company.com</span>
                  </div>
                </div>
                
                <div className="dropdown-divider"></div>
                
                <div className="dropdown-items">
                  <button className="dropdown-item" onClick={handleMyProfile}>
                    <span className="item-icon">👤</span>
                    <span className="item-text">پروفایل من</span>
                  </button>
                  <button className="dropdown-item" onClick={handleSettings}>
                    <span className="item-icon">⚙️</span>
                    <span className="item-text">تنظیمات</span>
                  </button>
                  <button className="dropdown-item" onClick={handleNewProfile}>
                    <span className="item-icon">➕</span>
                    <span className="item-text">پروفایل جدید</span>
                  </button>
                </div>
                
                <div className="dropdown-divider"></div>
                
                <button className="dropdown-logout" onClick={handleLogout}>
                  <span className="item-icon">🚪</span>
                  <span className="item-text">خروج از سیستم</span>
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </header>
  );
};

export default Header;