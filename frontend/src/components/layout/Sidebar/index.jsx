// src/components/layout/Sidebar/index.jsx (قسمت اصلاح شده)
import React from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ isOpen }) => {
  const location = useLocation();
  
  const menuItems = [
    { path: '/dashboard', icon: '📊', label: 'داشبورد', exact: false },
    { path: '/companies', icon: '🏢', label: 'شرکت‌ها' },
    { path: '/contracts', icon: '📄', label: 'قراردادها' },
    { path: '/products', icon: '📦', label: 'محصولات' },
    { path: '/invoices', icon: '💰', label: 'فاکتورها' },
    { path: '/customers', icon: '👥', label: 'مشتریان' },
    { path: '/reports', icon: '📈', label: 'گزارشات' },
    { path: '/settings', icon: '⚙️', label: 'تنظیمات' },
  ];

  // تابع برای بررسی فعال بودن لینک
  const isActive = (item) => {
    if (item.path === '/dashboard') {
      // برای داشبورد، بررسی کنیم آیا در صفحه اصلی هستیم یا نه
      return location.pathname === '/' || location.pathname === '/dashboard';
    }
    return location.pathname.startsWith(item.path);
  };

  return (
    <div className="sidebar-wrapper">
      {/* هدر Sidebar */}
      <div className="sidebar-header">
        <div className="sidebar-logo">
          <div className="sidebar-logo-icon">CM</div>
          {isOpen && <span className="sidebar-logo-text">منوی اصلی</span>}
        </div>
      </div>

      {/* منو */}
      <nav className="sidebar-nav">
        <ul className="menu-list">
          {menuItems.map((item, index) => (
            <li key={item.path} className="menu-item" style={{ '--item-index': index }}>
              <NavLink
                to={item.path}
                className={`menu-link ${isActive(item) ? 'active' : ''} ${!isOpen ? 'collapsed' : ''}`}
                end={item.exact}
              >
                <span className="menu-icon">{item.icon}</span>
                {isOpen && <span className="menu-label">{item.label}</span>}
                
                {/* Tooltip برای حالت بسته */}
                {!isOpen && (
                  <div className="menu-tooltip">
                    {item.label}
                  </div>
                )}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>
    </div>
  );
};

export default Sidebar;