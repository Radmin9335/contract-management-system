import React from 'react';
import './Card.css';

const Card = ({ 
  children, 
  title, 
  subtitle, 
  actions, 
  footer,
  variant = 'default',
  hoverable = false,
  className = ''
}) => {
  const cardClass = `card card-${variant} ${hoverable ? 'card-hover' : ''} ${className}`;

  return (
    <div className={cardClass}>
      {/* Header */}
      {(title || subtitle || actions) && (
        <div className="card-header">
          <div className="card-header-content">
            {title && <h3 className="card-title">{title}</h3>}
            {subtitle && <p className="card-subtitle">{subtitle}</p>}
          </div>
          
          {actions && (
            <div className="card-actions">
              {actions}
            </div>
          )}
        </div>
      )}

      {/* Body */}
      <div className="card-body">
        {children}
      </div>

      {/* Footer */}
      {footer && (
        <div className="card-footer">
          {footer}
        </div>
      )}
    </div>
  );
};

// Variant Card برای آمار
export const StatCard = ({ icon, title, value, change, color = 'primary' }) => (
  <Card variant="stat" className={`stat-card stat-${color}`}>
    <div className="stat-icon">{icon}</div>
    <div className="stat-content">
      <h4 className="stat-title">{title}</h4>
      <div className="stat-value">{value}</div>
      {change && (
        <div className={`stat-change ${change > 0 ? 'positive' : 'negative'}`}>
          {change > 0 ? '↗' : '↘'} {Math.abs(change)}%
        </div>
      )}
    </div>
  </Card>
);

// Variant Card برای خبر/مقاله
export const ArticleCard = ({ image, title, excerpt, date, author }) => (
  <Card variant="article" hoverable>
    {image && (
      <div className="article-image">
        <img src={image} alt={title} />
      </div>
    )}
    <div className="article-content">
      <h3 className="article-title">{title}</h3>
      <p className="article-excerpt">{excerpt}</p>
      <div className="article-meta">
        <span className="article-date">{date}</span>
        <span className="article-author">{author}</span>
      </div>
    </div>
  </Card>
);

export default Card;