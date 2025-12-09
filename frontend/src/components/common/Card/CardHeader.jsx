import React from 'react';
import './Card.css';

const CardHeader = ({ 
  children, 
  title, 
  subtitle, 
  actions,
  className = '' 
}) => {
  return (
    <div className={`card-header ${className}`}>
      <div className="card-header-content">
        {title && <h3 className="card-title">{title}</h3>}
        {subtitle && <p className="card-subtitle">{subtitle}</p>}
        {children}
      </div>
      
      {actions && (
        <div className="card-header-actions">
          {actions}
        </div>
      )}
    </div>
  );
};

export default CardHeader;