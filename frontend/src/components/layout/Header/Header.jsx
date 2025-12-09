import React from 'react';
import './Header.css';

const Header = () => {
  const navItems = [
    { id: 1, label: 'داشبورد', icon: '📊', link: '/' },
    { id: 2, label: 'قراردادها', icon: '📄', link: '/contracts' },
    { id: 3, label: 'محصولات', icon: '📦', link: '/products' },
    { id: 4, label: 'صورتحساب‌ها', icon: '💰', link: '/invoices' },
    { id: 5, label: 'مشتریان', icon: '👥', link: '/customers' },
    { id: 6, label: 'گزارشات', icon: '📈', link: '/reports' },
    { id: 7, label: 'تنظیمات', icon: '⚙️', link: '/settings' },
  ];

  return (
    <header className="app-header">
      <div className="logo">
        <span className="logo-icon">📊</span>
        <h1 className="logo-text">مدیریت قراردادها</h1>
      </div>

      <nav className="main-nav">
        <ul className="nav-list">
          {navItems.map(item => (
            <li key={item.id} className="nav-item">
              <a href={item.link} className="nav-link">
                <span className="nav-icon">{item.icon}</span>
                <span className="nav-label">{item.label}</span>
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="header-actions">
        <div className="search-box">
          <input 
            type="text" 
            placeholder="جستجو..." 
            className="search-input"
          />
          <button className="search-btn">🔍</button>
        </div>
        
        <button className="quick-action">
          <span>➕</span>
          <span>ایجاد جدید</span>
        </button>
      </div>
    </header>
  );
};

export default Header;