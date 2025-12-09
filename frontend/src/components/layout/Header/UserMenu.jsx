import React, { useState, useRef, useEffect } from 'react';
import './UserMenu.css';

const UserMenu = () => {
  const [isOpen, setIsOpen] = useState(false);
  const dropdownRef = useRef(null);

  const user = {
    name: 'احمد محمدی',
    email: 'ahmad@example.com',
    role: 'مدیر سیستم',
    avatar: '👨‍💼'
  };

  const menuItems = [
    { label: 'پروفایل من', icon: '👤', action: () => console.log('پروفایل') },
    { label: 'تنظیمات حساب', icon: '⚙️', action: () => console.log('تنظیمات') },
    { label: 'تغییر رمز عبور', icon: '🔒', action: () => console.log('رمز') },
    { label: 'خروج از سیستم', icon: '🚪', action: () => console.log('خروج') },
  ];

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
        setIsOpen(false);
      }
    };

    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  return (
    <div className="user-menu" ref={dropdownRef}>
      <button 
        className="user-button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        aria-label="منوی کاربر"
      >
        <div className="user-avatar">
          {user.avatar}
        </div>
        
        <div className="user-info">
          <span className="user-name">{user.name}</span>
          <span className="user-role">{user.role}</span>
        </div>
        
        <span className="dropdown-arrow">
          {isOpen ? '▲' : '▼'}
        </span>
      </button>

      {isOpen && (
        <div className="dropdown-menu">
          <div className="dropdown-header">
            <div className="user-avatar-large">
              {user.avatar}
            </div>
            <div className="user-details">
              <h4>{user.name}</h4>
              <p>{user.email}</p>
            </div>
          </div>
          
          <div className="dropdown-divider"></div>
          
          <div className="menu-items">
            {menuItems.map((item, index) => (
              <button
                key={index}
                className="menu-item"
                onClick={() => {
                  item.action();
                  setIsOpen(false);
                }}
              >
                <span className="menu-icon">{item.icon}</span>
                <span className="menu-label">{item.label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};

export default UserMenu;