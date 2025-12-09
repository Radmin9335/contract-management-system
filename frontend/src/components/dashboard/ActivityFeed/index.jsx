import React, { useState } from 'react';
import Card from '../../common/Card'; // تغییر این خط
import Button from '../../common/Button';
import './ActivityFeed.css';

const ActivityFeed = ({
  title = 'آخرین فعالیت‌ها',
  activities = [],
  maxItems = 5,
  showViewAll = true,
  loading = false,
  className = '',
}) => {
  const [visibleCount, setVisibleCount] = useState(maxItems);

  const activityTypes = {
    contract: { icon: '📄', color: '#0088CC', bg: '#E6F7FF' },
    payment: { icon: '💰', color: '#4CAF50', bg: '#E8F5E9' },
    product: { icon: '📦', color: '#FFC107', bg: '#FFF3CD' },
    support: { icon: '💬', color: '#9C27B0', bg: '#F3E5F5' },
    user: { icon: '👤', color: '#607D8B', bg: '#ECEFF1' },
    system: { icon: '⚙️', color: '#795548', bg: '#EFEBE9' },
    warning: { icon: '⚠️', color: '#FF4E33', bg: '#F8D7DA' },
    success: { icon: '✅', color: '#4CAF50', bg: '#E8F5E9' },
  };

  const formatTime = (timestamp) => {
    const now = new Date();
    const activityTime = new Date(timestamp);
    const diffMinutes = Math.floor((now - activityTime) / (1000 * 60));
    
    if (diffMinutes < 1) return 'همین الان';
    if (diffMinutes < 60) return `${diffMinutes} دقیقه پیش`;
    if (diffMinutes < 1440) return `${Math.floor(diffMinutes / 60)} ساعت پیش`;
    return `${Math.floor(diffMinutes / 1440)} روز پیش`;
  };

  const displayedActivities = loading 
    ? Array.from({ length: maxItems })
    : activities.slice(0, visibleCount);

  const loadMore = () => {
    setVisibleCount(prev => prev + 5);
  };

  return (
    <Card className={`activity-feed ${className}`}>
      <div className="activity-header">
        <h3 className="activity-title">{title}</h3>
        {showViewAll && !loading && activities.length > maxItems && (
          <Button 
            variant="ghost" 
            size="small"
            onClick={() => setVisibleCount(activities.length)}
          >
            مشاهده همه
          </Button>
        )}
      </div>

      <Card.Body> {/* تغییر این خط */}
        <div className="activity-list">
          {displayedActivities.map((activity, index) => (
            loading ? (
              <div key={index} className="activity-item loading">
                <div className="activity-icon shimmer"></div>
                <div className="activity-content">
                  <div className="activity-text shimmer"></div>
                  <div className="activity-time shimmer short"></div>
                </div>
              </div>
            ) : (
              <div key={activity.id || index} className="activity-item">
                <div 
                  className="activity-icon"
                  style={{ 
                    backgroundColor: activityTypes[activity.type]?.bg || '#F8F9FA',
                    color: activityTypes[activity.type]?.color || '#6C757D'
                  }}
                >
                  {activityTypes[activity.type]?.icon || '📌'}
                </div>
                
                <div className="activity-content">
                  <div className="activity-main">
                    <p className="activity-text">
                      <span className="activity-user">{activity.user}</span>
                      {' '}
                      <span className="activity-action">{activity.action}</span>
                      {' '}
                      {activity.target && (
                        <span className="activity-target">{activity.target}</span>
                      )}
                    </p>
                    
                    {activity.details && (
                      <p className="activity-details">{activity.details}</p>
                    )}
                  </div>
                  
                  <div className="activity-meta">
                    <span className="activity-time">
                      {formatTime(activity.timestamp)}
                    </span>
                    
                    {activity.status && (
                      <span className={`activity-status status-${activity.status}`}>
                        {activity.status === 'success' && '✅'}
                        {activity.status === 'pending' && '⏳'}
                        {activity.status === 'failed' && '❌'}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )
          ))}
        </div>

        {!loading && visibleCount < activities.length && (
          <div className="activity-footer">
            <Button 
              variant="outline" 
              size="small"
              onClick={loadMore}
              fullWidth
            >
              نمایش بیشتر
            </Button>
          </div>
        )}

        {!loading && activities.length === 0 && (
          <div className="activity-empty">
            <div className="empty-icon">📭</div>
            <p className="empty-text">هیچ فعالیتی ثبت نشده است</p>
          </div>
        )}
      </Card.Body> {/* تغییر این خط */}
    </Card>
  );
};

// کامپوننت برای فعالیت‌های مهم
export const ImportantActivities = ({ activities }) => (
  <ActivityFeed
    title="فعالیت‌های مهم"
    activities={activities.filter(a => a.important)}
    showViewAll={false}
  />
);

// کامپوننت برای فعالیت‌های کاربر
export const UserActivities = ({ userId, activities }) => (
  <ActivityFeed
    title="فعالیت‌های شما"
    activities={activities.filter(a => a.userId === userId)}
  />
);

export default ActivityFeed;