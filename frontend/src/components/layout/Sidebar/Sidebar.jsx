// src/components/layout/Sidebar/index.jsx
import React from 'react';
import { NavLink } from 'react-router-dom';
import './Sidebar.css';

const Sidebar = ({ isOpen }) => {
  const menuItems = [
    { path: '/', icon: '📊', label: 'داشبورد', exact: true },
    { path: '/companies', icon: '🏢', label: 'شرکت‌ها' },
    { path: '/contracts', icon: '📄', label: 'قراردادها' },
    { path: '/products', icon: '📦', label: 'محصولات' },
    { path: '/invoices', icon: '💰', label: 'فاکتورها' },
    { path: '/customers', icon: '👥', label: 'مشتریان' },
    { path: '/reports', icon: '📈', label: 'گزارشات' },
    { path: '/settings', icon: '⚙️', label: 'تنظیمات' },
  ];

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
          {menuItems.map((item) => (
            <li key={item.path} className="menu-item">
              <NavLink
                to={item.path}
                className={({ isActive }) => 
                  `menu-link ${isActive ? 'active' : ''} ${!isOpen ? 'collapsed' : ''}`
                }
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