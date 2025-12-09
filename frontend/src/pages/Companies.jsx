// src/pages/Companies/index.jsx
import React, { useEffect, useState } from 'react';
import Layout from "../components/layout/Layout";
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import useCompanyStore from '../store/useCompanyStore';
import './Companies.css';

const Companies = () => {
  const { 
    companies, 
    loading, 
    error,
    fetchCompanies, 
    createCompany, 
    updateCompany, 
    deleteCompany,
    clearError
  } = useCompanyStore();
  
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('all');
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingCompany, setEditingCompany] = useState(null);
  const [companyToDelete, setCompanyToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    registration_number: '',
    national_id: '',
    type: 'خصوصی',
    address: '',
    phone: '',
    email: '',
    website: '',
    description: '',
    status: 'فعال'
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    fetchCompanies();
  }, []);

  const handleFormChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'نام شرکت الزامی است';
    if (!formData.registration_number?.trim()) errors.registration_number = 'شماره ثبت الزامی است';
    
    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      errors.email = 'ایمیل معتبر نیست';
    }
    
    if (formData.phone && !/^[\d\s\-\(\)]{8,20}$/.test(formData.phone)) {
      errors.phone = 'شماره تلفن معتبر نیست';
    }
    
    if (formData.national_id && !/^\d{10,11}$/.test(formData.national_id.replace(/\s/g, ''))) {
      errors.national_id = 'شناسه ملی معتبر نیست';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      if (editingCompany) {
        await updateCompany(editingCompany.id, formData);
        alert(`شرکت ${formData.name} با موفقیت ویرایش شد`);
      } else {
        await createCompany(formData);
        alert(`شرکت ${formData.name} با موفقیت ایجاد شد`);
      }
      
      resetForm();
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      alert(error.message || 'خطا در ذخیره اطلاعات شرکت');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setShowFormModal(false);
    setEditingCompany(null);
    setFormData({
      name: '',
      registration_number: '',
      national_id: '',
      type: 'خصوصی',
      address: '',
      phone: '',
      email: '',
      website: '',
      description: '',
      status: 'فعال'
    });
    setFormErrors({});
  };

  const handleEdit = (company) => {
    setEditingCompany(company);
    setFormData({
      name: company.name || '',
      registration_number: company.registration_number || '',
      national_id: company.national_id || '',
      type: company.type || 'خصوصی',
      address: company.address || '',
      phone: company.phone || '',
      email: company.email || '',
      website: company.website || '',
      description: company.description || '',
      status: company.status || 'فعال'
    });
    setShowFormModal(true);
  };

  const handleDeleteClick = (company) => {
    setCompanyToDelete(company);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!companyToDelete) return;

    try {
      await deleteCompany(companyToDelete.id);
      alert(`شرکت ${companyToDelete.name} با موفقیت حذف شد`);
    } catch (error) {
      console.error('Error in handleDeleteConfirm:', error);
      alert(error.message || 'خطا در حذف شرکت');
    } finally {
      setShowDeleteModal(false);
      setCompanyToDelete(null);
    }
  };

  // فیلتر کردن شرکت‌ها
  const filteredCompanies = companies.filter(company => {
    const searchMatch = () => {
      if (!search.trim()) return true;
      
      const searchLower = search.toLowerCase();
      return (
        (company.name && company.name.toLowerCase().includes(searchLower)) ||
        (company.registration_number && company.registration_number.includes(search)) ||
        (company.national_id && company.national_id.includes(search)) ||
        (company.phone && company.phone.includes(search))
      );
    };

    const typeMatch = typeFilter === 'all' || company.type === typeFilter;

    return searchMatch() && typeMatch;
  });

  const handleClearFilters = () => {
    setSearch('');
    setTypeFilter('all');
  };

  const handleRetry = () => {
    clearError();
    fetchCompanies();
  };

  // آمار شرکت‌ها - شبیه Dashboard
  const companyStats = [
    {
      title: 'کل شرکت‌ها',
      value: companies.length.toString(),
      icon: '🏢',
      change: 0,
      color: '#0088CC'
    },
    {
      title: 'خصوصی',
      value: companies.filter(c => c.type === 'خصوصی').length.toString(),
      icon: '🏛️',
      change: 0,
      color: '#4CAF50'
    },
    {
      title: 'دولتی',
      value: companies.filter(c => c.type === 'دولتی').length.toString(),
      icon: '🏛️',
      change: 0,
      color: '#9C27B0'
    },
    {
      title: 'فعال',
      value: companies.filter(c => c.status === 'فعال').length.toString(),
      icon: '✅',
      change: 0,
      color: '#FF9800'
    }
  ];

  // ایجاد یک گروه StatsCard دستی - شبیه Dashboard
  const StatsCardGroup = ({ children, columns }) => {
    return (
      <div className="stats-card-group" style={{ gridTemplateColumns: `repeat(${columns}, 1fr)` }}>
        {children}
      </div>
    );
  };

  // ستون‌های جدول با طراحی بهتر
  const columns = [
    { 
      key: 'name', 
      title: 'نام شرکت',
      render: (value, company) => (
        <div className="company-cell">
          <span className="company-icon">🏢</span>
          <div className="company-info">
            <div className="company-name">{value || '---'}</div>
            <div className="company-details">
              <span className="company-type">{company.type || '---'}</span>
              {company.status === 'فعال' ? (
                <span className="status-badge active">فعال</span>
              ) : (
                <span className="status-badge inactive">غیرفعال</span>
              )}
            </div>
          </div>
        </div>
      )
    },
    { 
      key: 'registration_number', 
      title: 'شماره ثبت',
      render: (value) => (
        <div className="registration-cell">
          <span className="registration-icon">🔢</span>
          <span className="registration-number">{value || '---'}</span>
        </div>
      )
    },
    { 
      key: 'contact', 
      title: 'اطلاعات تماس',
      render: (_, company) => (
        <div className="contact-cell">
          {company.phone && (
            <div className="contact-item">
              <span className="contact-icon">📞</span>
              <span className="contact-value">{company.phone}</span>
            </div>
          )}
          {company.email && (
            <div className="contact-item">
              <span className="contact-icon">📧</span>
              <span className="contact-value">{company.email}</span>
            </div>
          )}
        </div>
      )
    },
    { 
      key: 'actions', 
      title: 'عملیات',
      render: (_, company) => (
        <div className="company-actions">
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleEdit(company)}
            title="ویرایش"
            className="action-btn"
          >
            ✏️
          </Button>
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleDeleteClick(company)}
            title="حذف"
            className="action-btn danger"
          >
            🗑️
          </Button>
        </div>
      )
    },
  ];

  if (loading && companies.length === 0) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading-text">در حال بارگذاری شرکت‌ها...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="companies-page">
        {/* کارت‌های آماری - شبیه Dashboard */}
        <StatsCardGroup columns={4}>
          {companyStats.map((stat, index) => (
            <Card.StatCard
              key={index}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              change={stat.change}
              color={stat.color}
            />
          ))}
        </StatsCardGroup>

        {/* محتوای اصلی */}
        <div className="companies-content">
          {/* ستون اصلی */}
          <div className="companies-main">
            {/* فیلترها و جستجو */}
            <Card className="filters-card">
              <Card.Header title="جستجو و فیلتر" />
              <Card.Body>
                <div className="filters-grid">
                  <div className="search-container">
                    <Input
                      placeholder="جستجو بر اساس نام، شماره ثبت، شناسه ملی..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      fullWidth
                      disabled={loading}
                      prefixIcon="🔍"
                    />
                  </div>
                  
                  <div className="filter-controls">
                    <div className="filter-row">
                      <Input
                        label="نوع شرکت"
                        as="select"
                        value={typeFilter}
                        onChange={(e) => setTypeFilter(e.target.value)}
                        options={[
                          { value: 'all', label: 'همه انواع' },
                          { value: 'خصوصی', label: 'خصوصی' },
                          { value: 'دولتی', label: 'دولتی' },
                          { value: 'نیمه دولتی', label: 'نیمه دولتی' },
                        ]}
                        disabled={loading}
                      />
                      
                      <div className="filter-buttons">
                        <Button 
                          variant="primary" 
                          onClick={() => fetchCompanies()}
                          loading={loading}
                          className="filter-btn"
                        >
                          🔍 اعمال فیلتر
                        </Button>
                        <Button 
                          variant="outline" 
                          onClick={handleClearFilters}
                          disabled={loading}
                          className="filter-btn"
                        >
                          🔄 پاک کردن
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>

            {/* جدول شرکت‌ها */}
            <Card className="companies-table-card">
              <Card.Header
                title="لیست شرکت‌ها"
                subtitle={`${filteredCompanies.length} شرکت یافت شد`}
                actions={
                  <div className="header-actions">
                    <Button 
                      variant="outline" 
                      size="small"
                      onClick={() => {
                        setEditingCompany(null);
                        resetForm();
                        setShowFormModal(true);
                      }}
                      disabled={loading}
                    >
                      ➕ شرکت جدید
                    </Button>
                    <Button 
                      variant="ghost" 
                      size="small"
                      disabled={loading}
                    >
                      📥 خروجی
                    </Button>
                  </div>
                }
              />
              <Card.Body>
                {filteredCompanies.length > 0 ? (
                  <Table
                    columns={columns}
                    data={filteredCompanies.map(company => ({ 
                      ...company, 
                      key: company.id || Math.random() 
                    }))}
                    loading={loading}
                    hoverable
                    striped
                    className="companies-table"
                  />
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">🏢</div>
                    <h3>شرکتی یافت نشد</h3>
                    <p>
                      {search || typeFilter !== 'all'
                        ? 'شرکتی با این فیلترها یافت نشد' 
                        : 'هنوز هیچ شرکتی ثبت نشده است'
                      }
                    </p>
                    <Button 
                      variant="primary" 
                      onClick={() => {
                        setEditingCompany(null);
                        resetForm();
                        setShowFormModal(true);
                      }}
                      className="mt-4"
                      disabled={loading}
                    >
                      ➕ ایجاد اولین شرکت
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          </div>

          {/* ستون کناری */}
          <div className="companies-sidebar">
            {/* خلاصه وضعیت */}
            <Card className="summary-card">
              <Card.Header title="خلاصه وضعیت" />
              <Card.Body>
                <div className="summary-list">
                  <div className="summary-item">
                    <div className="summary-info">
                      <span className="summary-label">شرکت‌های فعال</span>
                      <span className="summary-desc">در حال همکاری</span>
                    </div>
                    <span className="summary-value success">
                      {companies.filter(c => c.status === 'فعال').length}
                    </span>
                  </div>
                  <div className="summary-item">
                    <div className="summary-info">
                      <span className="summary-label">قراردادهای جاری</span>
                      <span className="summary-desc">با این شرکت‌ها</span>
                    </div>
                    <span className="summary-value">۲۴</span>
                  </div>
                  <div className="summary-item">
                    <div className="summary-info">
                      <span className="summary-label">درآمد ماهانه</span>
                      <span className="summary-desc">از شرکت‌ها</span>
                    </div>
                    <span className="summary-value warning">۱۵۰M</span>
                  </div>
                  <div className="summary-item">
                    <div className="summary-info">
                      <span className="summary-label">نیاز به پیگیری</span>
                      <span className="summary-desc">قراردادها</span>
                    </div>
                    <span className="summary-value danger">۳</span>
                  </div>
                </div>
              </Card.Body>
            </Card>

            {/* عملیات سریع */}
            <Card className="quick-actions-card">
              <Card.Header title="عملیات سریع" />
              <Card.Body>
                <div className="quick-actions-grid">
                  <Button
                    variant="primary"
                    className="quick-action-btn"
                    onClick={() => {
                      setEditingCompany(null);
                      resetForm();
                      setShowFormModal(true);
                    }}
                    fullWidth
                    disabled={loading}
                  >
                    🏢 شرکت جدید
                  </Button>
                  <Button
                    variant="success"
                    className="quick-action-btn"
                    fullWidth
                  >
                    📄 قرارداد جدید
                  </Button>
                  <Button
                    variant="info"
                    className="quick-action-btn"
                    fullWidth
                  >
                    📊 گزارش شرکت‌ها
                  </Button>
                  <Button
                    variant="warning"
                    className="quick-action-btn"
                    fullWidth
                  >
                    📧 ارسال ایمیل گروهی
                  </Button>
                </div>
              </Card.Body>
            </Card>

            {/* نمایش خطا */}
            {error && (
              <Card className="error-card">
                <Card.Body>
                  <div className="error-alert">
                    <div className="error-icon">⚠️</div>
                    <div className="error-message">{error}</div>
                    <Button 
                      variant="outline" 
                      onClick={handleRetry}
                      size="small"
                    >
                      تلاش مجدد
                    </Button>
                  </div>
                </Card.Body>
              </Card>
            )}
          </div>
        </div>
      </div>

      {/* مودال فرم شرکت */}
      <Modal
        isOpen={showFormModal}
        onClose={resetForm}
        title={editingCompany ? `ویرایش شرکت ${editingCompany.name}` : 'ثبت شرکت جدید'}
        size="lg"
      >
        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <Input
              label="نام شرکت *"
              name="name"
              value={formData.name}
              onChange={handleFormChange}
              placeholder="نام کامل شرکت"
              error={formErrors.name}
              required
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="شماره ثبت *"
              name="registration_number"
              value={formData.registration_number}
              onChange={handleFormChange}
              placeholder="شماره ثبت شرکت"
              error={formErrors.registration_number}
              required
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="شناسه ملی"
              name="national_id"
              value={formData.national_id}
              onChange={handleFormChange}
              placeholder="شناسه ملی شرکت"
              error={formErrors.national_id}
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="نوع شرکت"
              name="type"
              as="select"
              value={formData.type}
              onChange={handleFormChange}
              options={[
                { value: 'خصوصی', label: 'خصوصی' },
                { value: 'دولتی', label: 'دولتی' },
                { value: 'نیمه دولتی', label: 'نیمه دولتی' },
                { value: 'بین المللی', label: 'بین المللی' },
              ]}
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="تلفن"
              name="phone"
              value={formData.phone}
              onChange={handleFormChange}
              placeholder="شماره تلفن"
              error={formErrors.phone}
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="ایمیل"
              name="email"
              type="email"
              value={formData.email}
              onChange={handleFormChange}
              placeholder="آدرس ایمیل"
              error={formErrors.email}
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="وبسایت"
              name="website"
              value={formData.website}
              onChange={handleFormChange}
              placeholder="آدرس وبسایت"
              fullWidth
              disabled={isSubmitting}
            />
            
            <Input
              label="وضعیت"
              name="status"
              as="select"
              value={formData.status}
              onChange={handleFormChange}
              options={[
                { value: 'فعال', label: 'فعال' },
                { value: 'غیرفعال', label: 'غیرفعال' },
                { value: 'تعلیق', label: 'تعلیق' },
              ]}
              fullWidth
              disabled={isSubmitting}
            />
            
            <div className="form-col-span-2">
              <Input
                label="آدرس"
                name="address"
                value={formData.address}
                onChange={handleFormChange}
                placeholder="آدرس کامل شرکت"
                as="textarea"
                rows={2}
                fullWidth
                disabled={isSubmitting}
              />
            </div>
            
            <div className="form-col-span-2">
              <Input
                label="توضیحات"
                name="description"
                value={formData.description}
                onChange={handleFormChange}
                placeholder="توضیحات اضافی"
                as="textarea"
                rows={3}
                fullWidth
                disabled={isSubmitting}
              />
            </div>
          </div>
          
          <div className="modal-actions">
            <Button 
              variant="outline" 
              onClick={resetForm}
              disabled={isSubmitting}
            >
              انصراف
            </Button>
            <Button 
              variant="primary" 
              type="submit" 
              loading={isSubmitting}
              disabled={isSubmitting}
            >
              {editingCompany ? '💾 ذخیره تغییرات' : '➕ ثبت شرکت'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* مودال تأیید حذف */}
      <Modal
        isOpen={showDeleteModal}
        onClose={() => {
          setShowDeleteModal(false);
          setCompanyToDelete(null);
        }}
        title="تأیید حذف شرکت"
      >
        {companyToDelete && (
          <div className="delete-confirm">
            <div className="warning-icon">⚠️</div>
            <p className="warning-text">
              آیا از حذف شرکت <strong>"{companyToDelete.name}"</strong> مطمئن هستید؟
            </p>
            <p className="warning-note">
              این عمل قابل بازگشت نیست. تمام اطلاعات این شرکت حذف خواهد شد.
            </p>
            
            <div className="modal-actions">
              <Button 
                variant="outline" 
                onClick={() => {
                  setShowDeleteModal(false);
                  setCompanyToDelete(null);
                }}
                disabled={loading}
              >
                انصراف
              </Button>
              <Button 
                variant="danger" 
                onClick={handleDeleteConfirm}
                loading={loading}
                disabled={loading}
              >
                حذف شرکت
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </Layout>
  );
};

export default Companies;