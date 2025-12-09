import React, { useState } from 'react';
import './Navbar.css';

const Navbar = () => {
  const [activeNav, setActiveNav] = useState('dashboard');

  const navItems = [
    { id: 'dashboard', label: 'داشبورد', icon: '📊', badge: null },
    { id: 'contracts', label: 'قراردادها', icon: '📄', badge: 12 },
    { id: 'products', label: 'محصولات', icon: '📦', badge: 6 },
    { id: 'invoices', label: 'صورتحساب‌ها', icon: '💰', badge: 8 },
    { id: 'customers', label: 'مشتریان', icon: '👥', badge: 3 },
    { id: 'reports', label: 'گزارشات', icon: '📈', badge: null },
  ];

  return (
    <nav className="navbar">
      <ul className="nav-list">
        {navItems.map(item => (
          <li key={item.id} className="nav-item">
            <a
              href={`/${item.id}`}
              className={`nav-link ${activeNav === item.id ? 'active' : ''}`}
              onClick={(e) => {
                e.preventDefault();
                setActiveNav(item.id);
              }}
            >
              <span className="nav-icon">{item.icon}</span>
              <span className="nav-label">{item.label}</span>
              
              {item.badge && (
                <span className="nav-badge">
                  {item.badge}
                </span>
              )}
              
              {activeNav === item.id && (
                <span className="active-indicator"></span>
              )}
            </a>
          </li>
        ))}
      </ul>
      
      {/* جستجو */}
      <div className="nav-search">
        <div className="search-container">
          <input
            type="text"
            placeholder="جستجو..."
            className="search-input"
          />
          <button className="search-button">
            <span className="search-icon">🔍</span>
          </button>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;