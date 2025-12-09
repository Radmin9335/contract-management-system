import React from 'react';
import './Logo.css';

const Logo = ({ size = 'medium', showText = true }) => {
  const sizes = {
    small: { icon: '24px', text: '16px' },
    medium: { icon: '32px', text: '20px' },
    large: { icon: '48px', text: '24px' }
  };

  const currentSize = sizes[size] || sizes.medium;

  return (
    <div className="logo-container">
      <div className="logo-icon" style={{ fontSize: currentSize.icon }}>
        <span className="logo-gradient">📊</span>
      </div>
      
      {showText && (
        <div className="logo-text" style={{ fontSize: currentSize.text }}>
          <h1 className="logo-title">مدیریت قراردادها</h1>
          <p className="logo-subtitle">سامانه یکپارچه مدیریت</p>
        </div>
      )}
    </div>
  );
};

export default Logo;