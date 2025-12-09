// src/pages/Settings.jsx
import React, { useState, useEffect } from 'react';
import Layout from "../components/layout/Layout";
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Modal from '../components/common/Modal'; // اضافه شد
import useContractStore from '../store/useContractStore';
import useCompanyStore from '../store/useCompanyStore'; // اضافه شد
import './Settings.css';

const Settings = () => {
  const { fetchStats: fetchContractStats, stats: contractStats, loading: contractLoading } = useContractStore();
  const { fetchStats: fetchCompanyStats, stats: companyStats, loading: companyLoading } = useCompanyStore(); // اضافه شد
  
  const [activeTab, setActiveTab] = useState('general');
  const [settings, setSettings] = useState({
    companyName: 'شرکت فناوری اطلاعات',
    companyEmail: 'info@company.com',
    companyPhone: '021-12345678',
    language: 'fa',
    timezone: 'Asia/Tehran',
    notifications: true,
    emailAlerts: true,
    contractReminders: true,
    darkMode: false,
    twoFactorAuth: false,
    autoBackup: true,
    backupFrequency: 'daily',
    primaryColor: '#0088CC' // اضافه شد
  });
  
  const [isSaving, setIsSaving] = useState(false);
  const [showResetModal, setShowResetModal] = useState(false);

  const tabs = [
    { id: 'general', label: 'عمومی', icon: '⚙️', color: '#0088CC' },
    { id: 'security', label: 'امنیت', icon: '🔒', color: '#4CAF50' },
    { id: 'notifications', label: 'اعلان‌ها', icon: '🔔', color: '#FFC107' },
    { id: 'appearance', label: 'ظاهر', icon: '🎨', color: '#9C27B0' },
    { id: 'advanced', label: 'پیشرفته', icon: '🚀', color: '#607D8B' },
  ];

  const themeColors = [
    { name: 'آبی Mashable', value: '#0088CC' },
    { name: 'سبز', value: '#4CAF50' },
    { name: 'قرمز Mashable', value: '#FF4E33' },
    { name: 'بنفش', value: '#9C27B0' },
    { name: 'نارنجی', value: '#FF9800' },
    { name: 'فیروزه‌ای', value: '#00BCD4' },
  ];

  // بارگذاری آمار هنگام اولیه‌سازی
  useEffect(() => {
    fetchContractStats();
    fetchCompanyStats();
    
    // بارگذاری تنظیمات از localStorage
    const savedSettings = localStorage.getItem('app_settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const handleChange = (field, value) => {
    setSettings(prev => ({
      ...prev,
      [field]: value
    }));
  };

  const handleToggle = (field) => {
    setSettings(prev => ({
      ...prev,
      [field]: !prev[field]
    }));
  };

  // ارسال تنظیمات به API
  const handleSave = async () => {
    setIsSaving(true);
    try {
      // ذخیره در localStorage (موقت)
      localStorage.setItem('app_settings', JSON.stringify(settings));
      
      // اعمال تم تاریک
      if (settings.darkMode) {
        document.documentElement.setAttribute('data-theme', 'dark');
      } else {
        document.documentElement.removeAttribute('data-theme');
      }
      
      // اعمال رنگ اصلی
      if (settings.primaryColor) {
        document.documentElement.style.setProperty('--primary-color', settings.primaryColor);
      }
      
      console.log('تنظیمات برای ذخیره:', settings);
      
      // شبیه‌سازی تأخیر API
      await new Promise(resolve => setTimeout(resolve, 1000));
      
      alert('تنظیمات با موفقیت ذخیره شدند');
      
      // رفرش آمار بعد از ذخیره
      fetchContractStats();
      fetchCompanyStats();
    } catch (error) {
      console.error('خطا در ذخیره تنظیمات:', error);
      alert('خطا در ذخیره تنظیمات');
    } finally {
      setIsSaving(false);
    }
  };

  const handleResetSettings = () => {
    const defaultSettings = {
      companyName: 'شرکت فناوری اطلاعات',
      companyEmail: 'info@company.com',
      companyPhone: '021-12345678',
      language: 'fa',
      timezone: 'Asia/Tehran',
      notifications: true,
      emailAlerts: true,
      contractReminders: true,
      darkMode: false,
      twoFactorAuth: false,
      autoBackup: true,
      backupFrequency: 'daily',
      primaryColor: '#0088CC'
    };
    
    setSettings(defaultSettings);
    localStorage.setItem('app_settings', JSON.stringify(defaultSettings));
    document.documentElement.removeAttribute('data-theme');
    document.documentElement.style.setProperty('--primary-color', '#0088CC');
    
    setShowResetModal(false);
    alert('تنظیمات به حالت پیش‌فرض بازنشانی شدند');
  };

  const activeTabData = tabs.find(tab => tab.id === activeTab);
  const loading = contractLoading || companyLoading || isSaving;
  
  // ترکیب آمارها
  const combinedStats = {
    totalContracts: contractStats?.totals?.contracts || 0,
    totalCompanies: companyStats?.total_companies || 0,
    totalAmount: contractStats?.totals?.amount || 0
  };

  return (
    <Layout>
      <div className="settings-page">
        {/* هدر */}
        <div className="settings-header">
          <div className="header-content">
            <div>
              <h1 className="page-title">تنظیمات سیستم</h1>
              <p className="page-subtitle">تنظیمات و پیکربندی سامانه</p>
              <div className="stats-brief">
                <span className="stat-item">📊 {combinedStats.totalContracts} قرارداد</span>
                <span className="stat-item">🏢 {combinedStats.totalCompanies} شرکت</span>
                <span className="stat-item">💰 {combinedStats.totalAmount?.toLocaleString('fa-IR') || 0} تومان</span>
              </div>
            </div>
            <Button 
              variant="primary" 
              onClick={handleSave}
              disabled={loading}
              loading={isSaving}
            >
              {isSaving ? 'در حال ذخیره...' : '💾 ذخیره تغییرات'}
            </Button>
          </div>
        </div>

        <div className="settings-container">
          {/* تب‌ها */}
          <Card className="settings-tabs-card">
            <Card.Body>
              <div className="tabs-container">
                {tabs.map(tab => (
                  <Button
                    key={tab.id}
                    variant={activeTab === tab.id ? 'primary' : 'ghost'}
                    className={`tab-button ${activeTab === tab.id ? 'active' : ''}`}
                    onClick={() => setActiveTab(tab.id)}
                    fullWidth
                    style={{
                      '--tab-color': tab.color,
                      backgroundColor: activeTab === tab.id ? `${tab.color}20` : 'transparent',
                      color: activeTab === tab.id ? tab.color : '#6B7280'
                    }}
                    disabled={loading}
                  >
                    {tab.icon} {tab.label}
                  </Button>
                ))}
              </div>
            </Card.Body>
          </Card>

          {/* محتوای تب‌ها */}
          <div className="settings-content">
            <Card>
              <Card.Header
                title={activeTabData?.label}
                subtitle="تنظیمات مربوط به این بخش"
                actions={
                  <Button variant="outline" size="small" disabled={loading}>
                    راهنما
                  </Button>
                }
              />
              <Card.Body>
                {/* تب عمومی */}
                {activeTab === 'general' && (
                  <div className="general-settings">
                    <div className="form-grid">
                      <Input
                        label="نام شرکت"
                        value={settings.companyName}
                        onChange={(e) => handleChange('companyName', e.target.value)}
                        fullWidth
                        disabled={loading}
                      />
                      
                      <Input
                        label="آدرس ایمیل"
                        type="email"
                        value={settings.companyEmail}
                        onChange={(e) => handleChange('companyEmail', e.target.value)}
                        fullWidth
                        disabled={loading}
                      />
                      
                      <Input
                        label="شماره تماس"
                        type="tel"
                        value={settings.companyPhone}
                        onChange={(e) => handleChange('companyPhone', e.target.value)}
                        fullWidth
                        disabled={loading}
                      />
                      
                      <Input
                        label="زبان سیستم"
                        as="select"
                        value={settings.language}
                        onChange={(e) => handleChange('language', e.target.value)}
                        options={[
                          { value: 'fa', label: 'فارسی' },
                          { value: 'en', label: 'English' },
                          { value: 'ar', label: 'العربیة' },
                        ]}
                        fullWidth
                        disabled={loading}
                      />
                      
                      <Input
                        label="منطقه زمانی"
                        as="select"
                        value={settings.timezone}
                        onChange={(e) => handleChange('timezone', e.target.value)}
                        options={[
                          { value: 'Asia/Tehran', label: 'تهران (IRST)' },
                          { value: 'UTC', label: 'UTC' },
                          { value: 'Europe/London', label: 'لندن (GMT)' },
                        ]}
                        fullWidth
                        disabled={loading}
                      />
                    </div>
                  </div>
                )}

                {/* تب اعلان‌ها */}
                {activeTab === 'notifications' && (
                  <div className="notification-settings">
                    <Card className="notification-card">
                      <Card.Body>
                        <div className="notification-list">
                          <div className="notification-item">
                            <div className="notification-info">
                              <h4>🔔 اعلان‌های سیستم</h4>
                              <p>دریافت اعلان‌های مهم سیستم در پنل کاربری</p>
                            </div>
                            <div className="notification-toggle">
                              <div className="toggle-switch">
                                <input
                                  type="checkbox"
                                  id="notifications"
                                  checked={settings.notifications}
                                  onChange={() => handleToggle('notifications')}
                                  disabled={loading}
                                />
                                <label htmlFor="notifications" className="toggle-label"></label>
                              </div>
                            </div>
                          </div>
                          
                          <div className="notification-item">
                            <div className="notification-info">
                              <h4>📧 هشدارهای ایمیلی</h4>
                              <p>ارسال هشدارها و گزارش‌ها به ایمیل</p>
                            </div>
                            <div className="notification-toggle">
                              <div className="toggle-switch">
                                <input
                                  type="checkbox"
                                  id="emailAlerts"
                                  checked={settings.emailAlerts}
                                  onChange={() => handleToggle('emailAlerts')}
                                  disabled={loading}
                                />
                                <label htmlFor="emailAlerts" className="toggle-label"></label>
                              </div>
                            </div>
                          </div>
                          
                          <div className="notification-item">
                            <div className="notification-info">
                              <h4>⏰ یادآوری قراردادها</h4>
                              <p>یادآوری تاریخ پایان قراردادها قبل از موعد</p>
                            </div>
                            <div className="notification-toggle">
                              <div className="toggle-switch">
                                <input
                                  type="checkbox"
                                  id="contractReminders"
                                  checked={settings.contractReminders}
                                  onChange={() => handleToggle('contractReminders')}
                                  disabled={loading}
                                />
                                <label htmlFor="contractReminders" className="toggle-label"></label>
                              </div>
                            </div>
                          </div>
                        </div>
                      </Card.Body>
                    </Card>
                    
                    <div className="notification-schedule">
                      <h4>⏳ زمان‌بندی اعلان‌ها</h4>
                      <div className="schedule-grid">
                        <Input
                          label="ساعت شروع"
                          type="time"
                          defaultValue="08:00"
                          disabled={loading}
                        />
                        <Input
                          label="ساعت پایان"
                          type="time"
                          defaultValue="18:00"
                          disabled={loading}
                        />
                        <Input
                          label="تعطیلات"
                          as="select"
                          options={[
                            { value: 'none', label: 'ارسال در تعطیلات' },
                            { value: 'skip', label: 'ارسال نکن' },
                          ]}
                          disabled={loading}
                        />
                      </div>
                    </div>
                  </div>
                )}

                {/* تب ظاهر */}
                {activeTab === 'appearance' && (
                  <div className="appearance-settings">
                    <Card className="theme-card">
                      <Card.Body>
                        <h4>🎨 انتخاب تم</h4>
                        <div className="theme-options">
                          <Button
                            variant={!settings.darkMode ? 'primary' : 'outline'}
                            className="theme-button"
                            onClick={() => handleChange('darkMode', false)}
                            fullWidth
                            disabled={loading}
                          >
                            <div className="theme-preview light">
                              <div className="preview-header"></div>
                              <div className="preview-content"></div>
                              <div className="preview-sidebar"></div>
                            </div>
                            <span className="theme-label">☀️ روشن</span>
                          </Button>
                          
                          <Button
                            variant={settings.darkMode ? 'primary' : 'outline'}
                            className="theme-button"
                            onClick={() => handleChange('darkMode', true)}
                            fullWidth
                            disabled={loading}
                          >
                            <div className="theme-preview dark">
                              <div className="preview-header"></div>
                              <div className="preview-content"></div>
                              <div className="preview-sidebar"></div>
                            </div>
                            <span className="theme-label">🌙 تاریک</span>
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                    
                    <Card className="colors-card">
                      <Card.Body>
                        <h4>🎨 رنگ اصلی</h4>
                        <p>انتخاب رنگ اصلی رابط کاربری</p>
                        <div className="color-grid">
                          {themeColors.map(color => (
                            <button
                              key={color.value}
                              className="color-option"
                              style={{ 
                                backgroundColor: color.value,
                                border: settings.primaryColor === color.value ? '3px solid #333' : '1px solid #ddd'
                              }}
                              onClick={() => handleChange('primaryColor', color.value)}
                              title={color.name}
                              disabled={loading}
                            >
                              <span className="color-check">
                                {settings.primaryColor === color.value ? '✓' : ''}
                              </span>
                            </button>
                          ))}
                        </div>
                      </Card.Body>
                    </Card>
                  </div>
                )}

                {/* تب امنیت */}
                {activeTab === 'security' && (
                  <div className="security-settings">
                    <Card className="security-card">
                      <Card.Body>
                        <h4>🔐 تغییر رمز عبور</h4>
                        <div className="password-form">
                          <Input
                            type="password"
                            label="رمز عبور فعلی"
                            placeholder="رمز عبور فعلی خود را وارد کنید"
                            fullWidth
                            disabled={loading}
                          />
                          <Input
                            type="password"
                            label="رمز عبور جدید"
                            placeholder="رمز عبور جدید را وارد کنید"
                            fullWidth
                            disabled={loading}
                          />
                          <Input
                            type="password"
                            label="تکرار رمز عبور جدید"
                            placeholder="رمز عبور جدید را تکرار کنید"
                            fullWidth
                            disabled={loading}
                          />
                          <Button variant="primary" disabled={loading}>
                            💾 تغییر رمز
                          </Button>
                        </div>
                      </Card.Body>
                    </Card>
                    
                    <Card className="security-card">
                      <Card.Body>
                        <div className="security-item">
                          <div className="security-info">
                            <h4>🛡️ ورود دو مرحله‌ای</h4>
                            <p>افزایش امنیت حساب کاربری با تأیید دو مرحله‌ای</p>
                          </div>
                          <div className="security-toggle">
                            <div className="toggle-switch">
                              <input
                                type="checkbox"
                                id="twoFactorAuth"
                                checked={settings.twoFactorAuth}
                                onChange={() => handleToggle('twoFactorAuth')}
                                disabled={loading}
                              />
                              <label htmlFor="twoFactorAuth" className="toggle-label"></label>
                            </div>
                          </div>
                        </div>
                        
                        {settings.twoFactorAuth && (
                          <div className="two-factor-setup">
                            <p>📱 برای تنظیم ورود دو مرحله‌ای، از اپلیکیشن Google Authenticator استفاده کنید.</p>
                            <div className="qr-placeholder">
                              <div className="qr-code">📱</div>
                              <div className="qr-info">
                                <p>کد QR را اسکن کنید یا کد زیر را وارد نمایید:</p>
                                <code className="secret-code">JBSWY3DPEHPK3PXP</code>
                              </div>
                            </div>
                          </div>
                        )}
                      </Card.Body>
                    </Card>
                  </div>
                )}

                {/* تب پیشرفته */}
                {activeTab === 'advanced' && (
                  <div className="advanced-settings">
                    <Card className="advanced-card">
                      <Card.Body>
                        <h4>⚙️ پشتیبان‌گیری</h4>
                        <div className="backup-settings">
                          <div className="backup-item">
                            <div className="backup-info">
                              <h5>💾 پشتیبان‌گیری خودکار</h5>
                              <p>ایجاد خودکار پشتیبان از داده‌های سیستم</p>
                            </div>
                            <div className="backup-toggle">
                              <div className="toggle-switch">
                                <input
                                  type="checkbox"
                                  id="autoBackup"
                                  checked={settings.autoBackup}
                                  onChange={() => handleToggle('autoBackup')}
                                  disabled={loading}
                                />
                                <label htmlFor="autoBackup" className="toggle-label"></label>
                              </div>
                            </div>
                          </div>
                          
                          {settings.autoBackup && (
                            <div className="backup-options">
                              <Input
                                label="فرکانس پشتیبان‌گیری"
                                as="select"
                                value={settings.backupFrequency}
                                onChange={(e) => handleChange('backupFrequency', e.target.value)}
                                options={[
                                  { value: 'daily', label: 'روزانه' },
                                  { value: 'weekly', label: 'هفتگی' },
                                  { value: 'monthly', label: 'ماهانه' },
                                ]}
                                fullWidth
                                disabled={loading}
                              />
                              
                              <Input
                                label="نگهداری (روز)"
                                type="number"
                                defaultValue="30"
                                min="7"
                                max="365"
                                fullWidth
                                disabled={loading}
                              />
                            </div>
                          )}
                        </div>
                      </Card.Body>
                    </Card>
                    
                    <Card className="danger-card">
                      <Card.Body>
                        <div className="danger-header">
                          <h4>⚠️ منطقه خطر</h4>
                          <p>این عملیات‌ها غیرقابل بازگشت هستند</p>
                        </div>
                        
                        <div className="danger-actions">
                          <Button
                            variant="danger"
                            onClick={() => {
                              if (window.confirm('آیا از پاک کردن کش سیستم مطمئن هستید؟')) {
                                localStorage.removeItem('cache_data');
                                alert('کش سیستم پاک شد');
                              }
                            }}
                            disabled={loading}
                          >
                            🗑️ پاک کردن کش سیستم
                          </Button>
                          
                          <Button
                            variant="danger"
                            onClick={() => setShowResetModal(true)}
                            disabled={loading}
                          >
                            🔄 بازنشانی تنظیمات
                          </Button>
                        </div>
                        
                        <div className="danger-warning">
                          <p>🔒 قبل از هر عملیات، از امنیت داده‌های خود اطمینان حاصل کنید.</p>
                        </div>
                      </Card.Body>
                    </Card>
                  </div>
                )}
              </Card.Body>
              
              <Card.Footer>
                <div className="settings-footer">
                  <Button 
                    variant="outline" 
                    onClick={() => setShowResetModal(true)}
                    disabled={loading}
                  >
                    🔄 بازنشانی
                  </Button>
                  <Button 
                    variant="primary" 
                    onClick={handleSave}
                    disabled={loading}
                    loading={isSaving}
                  >
                    {isSaving ? 'در حال ذخیره...' : '💾 ذخیره تنظیمات'}
                  </Button>
                </div>
              </Card.Footer>
            </Card>
          </div>
        </div>
      </div>

      {/* مودال بازنشانی تنظیمات */}
      <Modal
        isOpen={showResetModal}
        onClose={() => setShowResetModal(false)}
        title="بازنشانی تنظیمات"
      >
        <div className="reset-modal-content">
          <p>آیا از بازنشانی تنظیمات به حالت پیش‌فرض مطمئن هستید؟</p>
          <p className="text-muted small">
            این عمل باعث بازگشت تمام تنظیمات به حالت اولیه می‌شود.
          </p>
          
          <div className="modal-actions">
            <Button
              variant="outline"
              onClick={() => setShowResetModal(false)}
            >
              انصراف
            </Button>
            <Button
              variant="danger"
              onClick={handleResetSettings}
            >
              بازنشانی
            </Button>
          </div>
        </div>
      </Modal>
    </Layout>
  );
};

export default Settings;