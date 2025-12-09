import React from 'react';
import Card from '../../common/Card';
import './StatsCard.css';

const StatsCard = ({
  title,
  value,
  icon,
  change, // تغییر نام از trend به change
  changeLabel = 'تغییر',
  color = 'primary',
  loading = false,
  formatValue = (val) => val,
  description, // اضافه کردن description
  trend = 'neutral', // 'up', 'down', 'neutral'
  onClick,
}) => {
  const colors = {
    primary: { bg: '#E6F7FF', text: '#0088CC', trend: '#00A8FF' },
    success: { bg: '#E8F5E9', text: '#4CAF50', trend: '#66BB6A' },
    warning: { bg: '#FFF3CD', text: '#FFC107', trend: '#FFD54F' },
    danger: { bg: '#F8D7DA', text: '#FF4E33', trend: '#FF6B33' },
    info: { bg: '#E3F2FD', text: '#2196F3', trend: '#42A5F5' },
    blue: { bg: '#E6F7FF', text: '#0088CC', trend: '#00A8FF' },
    green: { bg: '#E8F5E9', text: '#4CAF50', trend: '#66BB6A' },
    purple: { bg: '#F3E5F5', text: '#9C27B0', trend: '#AB47BC' },
    red: { bg: '#F8D7DA', text: '#FF4E33', trend: '#FF6B33' },
  };

  const currentColor = colors[color] || colors.primary;

  // تابع برای تشخیص اتوماتیک trend از change
  const detectTrend = (changeValue) => {
    if (!changeValue) return 'neutral';
    if (changeValue.includes('+')) return 'up';
    if (changeValue.includes('-')) return 'down';
    return 'neutral';
  };

  // تابع برای اطمینان از اینکه change نمایش درستی دارد
  const getSafeChange = (changeValue) => {
    if (!changeValue) return null;
    
    // بررسی اینکه آیا change یک عدد است یا رشته درصد
    if (typeof changeValue === 'number') {
      if (isNaN(changeValue)) return null;
      return changeValue >= 0 ? `+${changeValue.toFixed(1)}%` : `${changeValue.toFixed(1)}%`;
    }
    
    // اگر رشته است
    if (typeof changeValue === 'string') {
      // بررسی اینکه آیا شامل NaN است
      if (changeValue.includes('NaN')) return null;
      return changeValue;
    }
    
    return null;
  };

  const safeChange = getSafeChange(change);
  const finalTrend = trend || detectTrend(safeChange);

  return (
    <Card 
      className="stats-card" 
      hoverable 
      onClick={onClick}
      style={{
        '--stats-bg': currentColor.bg,
        '--stats-text': currentColor.text,
        '--stats-trend': currentColor.trend,
      }}
    >
      <Card.Body>
        {loading ? (
          <div className="stats-card-loading">
            <div className="loading-shimmer"></div>
            <div className="loading-shimmer short"></div>
          </div>
        ) : (
          <>
            <div className="stats-header">
              <div className="stats-icon">
                {icon}
              </div>
              {safeChange && (
                <div className="stats-change">
                  <span className={`change-indicator ${finalTrend}`}>
                    {finalTrend === 'up' ? '↗' : 
                     finalTrend === 'down' ? '↘' : '→'}
                  </span>
                  <span className="change-value">
                    {safeChange}
                  </span>
                </div>
              )}
            </div>

            <div className="stats-content">
              <h3 className="stats-value">
                {formatValue(value)}
              </h3>
              <p className="stats-title">
                {title}
              </p>
              
              {description && (
                <p className="stats-description">
                  {description}
                </p>
              )}
            </div>

            {safeChange && (
              <div className="stats-footer">
                <span className="change-label">
                  {changeLabel}
                </span>
              </div>
            )}
          </>
        )}
      </Card.Body>
    </Card>
  );
};

// کامپوننت برای گروه‌بندی کارت‌های آماری
export const StatsCardGroup = ({ children, columns = 4 }) => {
  const gridClass = `stats-grid stats-grid-${columns}`;
  
  return (
    <div className={gridClass}>
      {children}
    </div>
  );
};

export default StatsCard;