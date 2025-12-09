// src/components/common/Card/index.jsx
import React from 'react';
import CardHeader from './CardHeader';
import CardBody from './CardBody';
import CardFooter from './CardFooter';
import './Card.css';

// ابتدا کامپوننت اصلی Card را تعریف می‌کنیم
const Card = ({ 
  children, 
  variant = 'default',
  hoverable = false,
  className = '',
  onClick,
  ...props 
}) => {
  const cardClass = `
    card 
    card-${variant}
    ${hoverable ? 'card-hoverable' : ''}
    ${onClick ? 'card-clickable' : ''}
    ${className}
  `.trim();

  return (
    <div className={cardClass} onClick={onClick} {...props}>
      {children}
    </div>
  );
};

// کامپوننت StatCard که از Card استفاده می‌کند
const StatCard = ({ icon, title, value, change, color = 'primary' }) => {
  // ایجاد یک کامپوننت Card موقتی برای استفاده داخلی
  const TempCard = ({ children, ...props }) => (
    <div className={`card card-stat stat-card stat-${color}`} {...props}>
      {children}
    </div>
  );
  
  TempCard.Body = CardBody;
  
  return (
    <TempCard>
      <CardBody>
        <div className="stat-content">
          <div className="stat-icon">{icon}</div>
          <div className="stat-details">
            <h4 className="stat-title">{title}</h4>
            <div className="stat-value">{value}</div>
            {change && (
              <div className={`stat-change ${change > 0 ? 'positive' : 'negative'}`}>
                {change > 0 ? '↗' : '↘'} {Math.abs(change)}%
              </div>
            )}
          </div>
        </div>
      </CardBody>
    </TempCard>
  );
};

// کامپوننت ArticleCard که از Card استفاده می‌کند
const ArticleCard = ({ image, title, excerpt, meta, onClick }) => {
  // ایجاد یک کامپوننت Card موقتی برای استفاده داخلی
  const TempCard = ({ children, ...props }) => (
    <div className={`card card-article ${onClick ? 'card-clickable' : ''}`} 
         onClick={onClick} {...props}>
      {children}
    </div>
  );
  
  TempCard.Body = CardBody;
  
  return (
    <TempCard hoverable onClick={onClick}>
      {image && (
        <div className="article-image">
          <img src={image} alt={title} />
        </div>
      )}
      <CardBody>
        <h3 className="article-title">{title}</h3>
        {excerpt && <p className="article-excerpt">{excerpt}</p>}
        {meta && <div className="article-meta">{meta}</div>}
      </CardBody>
    </TempCard>
  );
};

// اتصال کامپوننت‌ها به Card اصلی
Card.Header = CardHeader;
Card.Body = CardBody;
Card.Footer = CardFooter;
Card.StatCard = StatCard;
Card.ArticleCard = ArticleCard;

// اکسپورت‌ها
export default Card;
export { StatCard, ArticleCard, CardHeader, CardBody, CardFooter };