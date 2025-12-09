// src/pages/Profile/index.jsx
import React, { useState } from 'react';
import Layout from '../../components/layout/Layout';
import Card from '../../components/common/Card';
import Button from '../../components/common/Button';
import Input from '../../components/common/Input';
import './Profile.css';

const Profile = () => {
  const [isEditing, setIsEditing] = useState(false);
  const [formData, setFormData] = useState({
    fullName: 'مدیر سیستم',
    email: 'admin@company.com',
    phone: '09123456789',
    role: 'مدیر ارشد',
    department: 'مدیریت',
    joinDate: '1402/01/01',
    bio: 'مدیر سیستم با سابقه ۵ سال فعالیت در زمینه مدیریت نرم‌افزار'
  });

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
  };

  const handleSave = () => {
    setIsEditing(false);
    alert('تغییرات با موفقیت ذخیره شد');
  };

  const handleCancel = () => {
    setIsEditing(false);
    setFormData({
      fullName: 'مدیر سیستم',
      email: 'admin@company.com',
      phone: '09123456789',
      role: 'مدیر ارشد',
      department: 'مدیریت',
      joinDate: '1402/01/01',
      bio: 'مدیر سیستم با سابقه ۵ سال فعالیت در زمینه مدیریت نرم‌افزار'
    });
  };

  return (
    <Layout>
      <div className="profile-page">
        {/* هدر پروفایل */}
        <Card className="profile-header-card">
          <Card.Body>
            <div className="profile-header">
              <div className="profile-avatar-section">
                <div className="profile-avatar-large">
                  <div className="avatar-large">👤</div>
                </div>
                <div className="profile-avatar-info">
                  <h1 className="profile-name">{formData.fullName}</h1>
                  <p className="profile-role">{formData.role} - {formData.department}</p>
                  <p className="profile-join-date">عضویت از: {formData.joinDate}</p>
                </div>
              </div>
              
              <div className="profile-actions">
                <Button 
                  variant={isEditing ? "outline" : "primary"}
                  onClick={() => setIsEditing(!isEditing)}
                >
                  {isEditing ? '❌ انصراف' : '✏️ ویرایش پروفایل'}
                </Button>
                {isEditing && (
                  <Button variant="success" onClick={handleSave}>
                    💾 ذخیره تغییرات
                  </Button>
                )}
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* اطلاعات پروفایل */}
        <div className="profile-content">
          <Card>
            <Card.Header title="اطلاعات شخصی" />
            <Card.Body>
              <div className="profile-form">
                <div className="form-grid">
                  <Input
                    label="نام کامل"
                    name="fullName"
                    value={formData.fullName}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    fullWidth
                  />
                  
                  <Input
                    label="ایمیل"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    fullWidth
                  />
                  
                  <Input
                    label="شماره تلفن"
                    name="phone"
                    value={formData.phone}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    fullWidth
                  />
                  
                  <Input
                    label="سمت"
                    name="role"
                    value={formData.role}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    fullWidth
                  />
                  
                  <Input
                    label="دپارتمان"
                    name="department"
                    value={formData.department}
                    onChange={handleInputChange}
                    disabled={!isEditing}
                    fullWidth
                  />
                  
                  <Input
                    label="تاریخ عضویت"
                    name="joinDate"
                    value={formData.joinDate}
                    onChange={handleInputChange}
                    disabled={true}
                    fullWidth
                  />
                </div>
                
                <div className="form-bio">
                  <Input
                    label="درباره من"
                    name="bio"
                    value={formData.bio}
                    onChange={handleInputChange}
                    as="textarea"
                    rows={4}
                    disabled={!isEditing}
                    fullWidth
                  />
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* آمار و اطلاعات */}
          <div className="profile-stats">
            <Card>
              <Card.Header title="آمار فعالیت" />
              <Card.Body>
                <div className="stats-grid">
                  <div className="stat-item">
                    <div className="stat-icon">📊</div>
                    <div className="stat-content">
                      <div className="stat-value">۲۴</div>
                      <div className="stat-label">پروژه فعال</div>
                    </div>
                  </div>
                  
                  <div className="stat-item">
                    <div className="stat-icon">👥</div>
                    <div className="stat-content">
                      <div className="stat-value">۸</div>
                      <div className="stat-label">تیم تحت مدیریت</div>
                    </div>
                  </div>
                  
                  <div className="stat-item">
                    <div className="stat-icon">⭐</div>
                    <div className="stat-content">
                      <div className="stat-value">۹۸%</div>
                      <div className="stat-label">رضایت مشتری</div>
                    </div>
                  </div>
                  
                  <div className="stat-item">
                    <div className="stat-icon">📅</div>
                    <div className="stat-content">
                      <div className="stat-value">۱۵۰</div>
                      <div className="stat-label">روز فعالیت</div>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Profile;