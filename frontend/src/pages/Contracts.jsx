// src/pages/Contracts.jsx
import React, { useState, useEffect, useMemo } from 'react';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import useContractStore from '../store/useContractStore';
import './Contracts.css';

const Contracts = () => {
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingContract, setEditingContract] = useState(null);
  const [contractToDelete, setContractToDelete] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    company_id: '',
    amount: '',
    start_date: '',
    end_date: '',
    description: '',
    status: 'پیش‌نویس'
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // استفاده از store
  const {
    contracts = [],
    stats,
    loading,
    error,
    fetchContracts,
    fetchStats,
    deleteContract,
    createContract,
    updateContract,
    clearError
  } = useContractStore();

  // بارگذاری اولیه
  useEffect(() => {
    fetchContracts();
    fetchStats();
  }, []);

  // فیلتر کردن قراردادها
  const filteredContracts = useMemo(() => {
    if (!Array.isArray(contracts)) {
      console.error('contracts is not an array:', contracts);
      return [];
    }
    
    return contracts.filter(contract => {
      if (!contract) return false;
      
      const matchesSearch = 
        search === '' ||
        (contract.title && contract.title.toLowerCase().includes(search.toLowerCase())) ||
        (contract.company?.name && contract.company.name.toLowerCase().includes(search.toLowerCase()));
      
      const matchesStatus = 
        statusFilter === 'all' || 
        contract.status === statusFilter;
      
      const matchesDate = () => {
        if (!fromDate && !toDate) return true;
        
        const contractDate = new Date(contract.start_date || contract.created_at);
        if (isNaN(contractDate.getTime())) return true;
        
        const from = fromDate ? new Date(fromDate) : null;
        const to = toDate ? new Date(toDate) : null;
        
        let matches = true;
        if (from && !isNaN(from.getTime())) matches = matches && contractDate >= from;
        if (to && !isNaN(to.getTime())) matches = matches && contractDate <= to;
        
        return matches;
      };
      
      return matchesSearch && matchesStatus && matchesDate();
    });
  }, [contracts, search, statusFilter, fromDate, toDate]);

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
    
    if (!formData.title.trim()) errors.title = 'عنوان قرارداد الزامی است';
    if (!formData.company_id) errors.company_id = 'انتخاب شرکت الزامی است';
    if (!formData.start_date) errors.start_date = 'تاریخ شروع الزامی است';
    if (!formData.end_date) errors.end_date = 'تاریخ پایان الزامی است';
    
    if (formData.amount && formData.amount < 0) {
      errors.amount = 'مبلغ نمی‌تواند منفی باشد';
    }
    
    if (formData.start_date && formData.end_date) {
      const start = new Date(formData.start_date);
      const end = new Date(formData.end_date);
      if (end < start) {
        errors.end_date = 'تاریخ پایان باید بعد از تاریخ شروع باشد';
      }
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      if (editingContract) {
        await updateContract(editingContract.id, formData);
        alert(`قرارداد "${formData.title}" با موفقیت ویرایش شد`);
      } else {
        await createContract(formData);
        alert(`قرارداد "${formData.title}" با موفقیت ایجاد شد`);
      }
      
      resetForm();
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      alert(error.message || 'خطا در ذخیره اطلاعات قرارداد');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setShowFormModal(false);
    setEditingContract(null);
    setFormData({
      title: '',
      company_id: '',
      amount: '',
      start_date: '',
      end_date: '',
      description: '',
      status: 'پیش‌نویس'
    });
    setFormErrors({});
  };

  const handleEdit = (contract) => {
    setEditingContract(contract);
    setFormData({
      title: contract.title || '',
      company_id: contract.company_id || '',
      amount: contract.amount || '',
      start_date: contract.start_date || '',
      end_date: contract.end_date || '',
      description: contract.description || '',
      status: contract.status || 'پیش‌نویس'
    });
    setShowFormModal(true);
  };

  const handleDeleteClick = (contract) => {
    setContractToDelete(contract);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!contractToDelete) return;

    try {
      await deleteContract(contractToDelete.id);
      alert(`قرارداد "${contractToDelete.title}" با موفقیت حذف شد`);
    } catch (error) {
      console.error('Error in handleDeleteConfirm:', error);
      alert(error.message || 'خطا در حذف قرارداد');
    } finally {
      setShowDeleteModal(false);
      setContractToDelete(null);
    }
  };

  const handleViewContract = (contractId) => {
    window.location.href = `/contracts/${contractId}`;
  };

  const handleApproveContract = async (contractId) => {
    try {
      await updateContract(contractId, { status: 'فعال' });
      fetchContracts();
    } catch (error) {
      console.error('خطا در تأیید قرارداد:', error);
      alert('خطا در تأیید قرارداد');
    }
  };

  const handleExportExcel = async () => {
    try {
      // در آینده اینجا API call برای export
      alert('گزارش آماده شد. در حالت واقعی فایل دانلود می‌شود.');
    } catch (error) {
      console.error('خطا در صادرات:', error);
      alert('خطا در ایجاد گزارش');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setFromDate('');
    setToDate('');
  };

  const handleRetry = () => {
    clearError();
    fetchContracts();
  };

  const tableColumns = [
    { 
      key: 'title', 
      title: 'عنوان قرارداد',
      render: (value, row) => (
        <div className="contract-name-cell">
          <div className="contract-name">{value || 'بدون عنوان'}</div>
          <div className="contract-meta">
            <span className="contract-company">{row.company?.name || 'بدون شرکت'}</span>
            {row.status === 'فعال' ? (
              <span className="status-badge active">فعال</span>
            ) : row.status === 'در انتظار تایید' ? (
              <span className="status-badge pending">در انتظار</span>
            ) : row.status === 'پیش‌نویس' ? (
              <span className="status-badge draft">پیش‌نویس</span>
            ) : (
              <span className="status-badge inactive">غیرفعال</span>
            )}
          </div>
        </div>
      )
    },
    { 
      key: 'amount', 
      title: 'مبلغ',
      render: (value) => (
        <span className="amount-cell">
          {value ? (
            <>
              <span className="amount-value">{value.toLocaleString('fa-IR')}</span>
              <span className="amount-currency">تومان</span>
            </>
          ) : 'تعیین نشده'}
        </span>
      )
    },
    { 
      key: 'dates', 
      title: 'بازه زمانی',
      render: (_, row) => (
        <div className="dates-cell">
          {row.start_date ? (
            <div className="date-item">
              <span className="date-label">شروع:</span>
              <span className="date-value">{new Date(row.start_date).toLocaleDateString('fa-IR')}</span>
            </div>
          ) : null}
          {row.end_date ? (
            <div className="date-item">
              <span className="date-label">پایان:</span>
              <span className="date-value">{new Date(row.end_date).toLocaleDateString('fa-IR')}</span>
            </div>
          ) : null}
        </div>
      )
    },
    { 
      key: 'actions', 
      title: 'عملیات',
      render: (_, row) => (
        <div className="contract-actions">
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleViewContract(row.id)}
            title="مشاهده"
            className="action-btn"
          >
            👁️
          </Button>
          
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleEdit(row)}
            title="ویرایش"
            className="action-btn"
          >
            ✏️
          </Button>
          
          {row.status === 'در انتظار تایید' && (
            <Button
              variant="ghost"
              size="small"
              onClick={() => handleApproveContract(row.id)}
              title="تأیید"
              className="action-btn success"
            >
              ✅
            </Button>
          )}
          
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleDeleteClick(row)}
            title="حذف"
            className="action-btn danger"
          >
            🗑️
          </Button>
        </div>
      )
    }
  ];

  // آمار قراردادها
  const contractStats = [
    {
      title: 'کل قراردادها',
      value: contracts.length.toString(),
      icon: '📄',
      color: '#0088CC'
    },
    {
      title: 'فعال',
      value: contracts.filter(c => c.status === 'فعال').length.toString(),
      icon: '✅',
      color: '#4CAF50'
    },
    {
      title: 'در انتظار',
      value: contracts.filter(c => c.status === 'در انتظار تایید').length.toString(),
      icon: '⏳',
      color: '#FF9800'
    },
    {
      title: 'پیش‌نویس',
      value: contracts.filter(c => c.status === 'پیش‌نویس').length.toString(),
      icon: '📝',
      color: '#9C27B0'
    }
  ];

  if (loading && contracts.length === 0) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading-text">در حال بارگذاری قراردادها...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="contracts-page">
        {/* هدر صفحه */}
        <div className="page-header">
          <div className="header-content">
            <div>
              <h1 className="page-title">مدیریت قراردادها</h1>
              <p className="page-subtitle">
                ایجاد، ویرایش و پیگیری قراردادهای شما
              </p>
            </div>
            <Button 
              variant="primary" 
              onClick={() => {
                setEditingContract(null);
                resetForm();
                setShowFormModal(true);
              }}
              disabled={loading}
            >
              📄 قرارداد جدید
            </Button>
          </div>
        </div>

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

        {/* آمار */}
        <div className="contracts-stats">
          {contractStats.map((stat, index) => (
            <Card.StatCard
              key={index}
              title={stat.title}
              value={stat.value}
              icon={stat.icon}
              color={stat.color}
            />
          ))}
        </div>

        {/* فیلترها */}
        <Card>
          <Card.Header title="جستجو و فیلتر" />
          <Card.Body>
            <div className="filter-grid">
              <div className="search-container">
                <Input
                  placeholder="جستجو بر اساس عنوان، نام شرکت..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  fullWidth
                  disabled={loading}
                />
              </div>
              
              <div className="filter-controls">
                <div className="filter-row">
                  <Input
                    label="وضعیت قرارداد"
                    as="select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    options={[
                      { value: 'all', label: 'همه وضعیت‌ها' },
                      { value: 'فعال', label: 'فعال' },
                      { value: 'در انتظار تایید', label: 'در انتظار' },
                      { value: 'پیش‌نویس', label: 'پیش‌نویس' },
                      { value: 'منقضی', label: 'منقضی' },
                      { value: 'لغو شده', label: 'لغو شده' }
                    ]}
                    disabled={loading}
                  />
                  
                  <Input
                    label="از تاریخ"
                    type="date"
                    value={fromDate}
                    onChange={(e) => setFromDate(e.target.value)}
                    disabled={loading}
                  />
                  
                  <Input
                    label="تا تاریخ"
                    type="date"
                    value={toDate}
                    onChange={(e) => setToDate(e.target.value)}
                    disabled={loading}
                  />
                </div>
                
                <div className="filter-buttons">
                  <Button 
                    variant="primary" 
                    onClick={() => fetchContracts()}
                    loading={loading}
                  >
                    🔍 اعمال فیلتر
                  </Button>
                  <Button 
                    variant="outline" 
                    onClick={handleClearFilters}
                    disabled={loading}
                  >
                    🔄 پاک کردن
                  </Button>
                </div>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* جدول قراردادها */}
        <Card>
          <Card.Header
            title="لیست قراردادها"
            subtitle={`${filteredContracts.length} قرارداد یافت شد`}
            actions={
              <div className="header-actions">
                <Button 
                  variant="outline" 
                  size="small"
                  onClick={handleExportExcel}
                  disabled={loading}
                >
                  📥 خروجی Excel
                </Button>
                <Button 
                  variant="outline" 
                  size="small"
                  disabled={loading}
                >
                  🖨️ چاپ
                </Button>
              </div>
            }
          />
          <Card.Body>
            {filteredContracts.length > 0 ? (
              <Table
                columns={tableColumns}
                data={filteredContracts.map(contract => ({ 
                  ...contract, 
                  key: contract.id || Math.random() 
                }))}
                loading={loading}
                hoverable
                striped
                className="contracts-table"
              />
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📄</div>
                <h3>قراردادی یافت نشد</h3>
                <p>
                  {search || statusFilter !== 'all' || fromDate || toDate
                    ? 'قراردادی با این فیلترها یافت نشد' 
                    : 'هنوز هیچ قراردادی ثبت نشده است'
                  }
                </p>
                <Button 
                  variant="primary" 
                  onClick={() => {
                    setEditingContract(null);
                    resetForm();
                    setShowFormModal(true);
                  }}
                  className="mt-4"
                  disabled={loading}
                >
                  📄 ایجاد اولین قرارداد
                </Button>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* مودال فرم قرارداد */}
        <Modal
          isOpen={showFormModal}
          onClose={resetForm}
          title={editingContract ? `ویرایش قرارداد "${editingContract.title}"` : 'ایجاد قرارداد جدید'}
          size="lg"
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <Input
                label="عنوان قرارداد *"
                name="title"
                value={formData.title}
                onChange={handleFormChange}
                placeholder="عنوان قرارداد"
                error={formErrors.title}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="شرکت *"
                name="company_id"
                as="select"
                value={formData.company_id}
                onChange={handleFormChange}
                options={[
                  { value: '', label: 'انتخاب شرکت' },
                  { value: '1', label: 'شرکت تجارت الکترونیک' },
                  { value: '2', label: 'بانک ملی' },
                  { value: '3', label: 'شرکت نوآوران' },
                  { value: '4', label: 'فناوری اطلاعات پارس' },
                  { value: '5', label: 'مهندسی راه‌کارهای نوین' }
                ]}
                error={formErrors.company_id}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="مبلغ (تومان)"
                name="amount"
                type="number"
                value={formData.amount}
                onChange={handleFormChange}
                placeholder="مبلغ قرارداد"
                error={formErrors.amount}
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
                  { value: 'پیش‌نویس', label: 'پیش‌نویس' },
                  { value: 'در انتظار تایید', label: 'در انتظار تایید' },
                  { value: 'فعال', label: 'فعال' },
                  { value: 'منقضی', label: 'منقضی' },
                  { value: 'لغو شده', label: 'لغو شده' }
                ]}
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="تاریخ شروع *"
                name="start_date"
                type="date"
                value={formData.start_date}
                onChange={handleFormChange}
                error={formErrors.start_date}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="تاریخ پایان *"
                name="end_date"
                type="date"
                value={formData.end_date}
                onChange={handleFormChange}
                error={formErrors.end_date}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <div className="form-col-span-2">
                <Input
                  label="توضیحات"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="توضیحات تکمیلی درباره قرارداد"
                  as="textarea"
                  rows={4}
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
                {editingContract ? '💾 ذخیره تغییرات' : '📄 ایجاد قرارداد'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* مودال تأیید حذف */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setContractToDelete(null);
          }}
          title="تأیید حذف قرارداد"
        >
          {contractToDelete && (
            <div className="delete-confirm">
              <div className="warning-icon">⚠️</div>
              <p className="warning-text">
                آیا از حذف قرارداد <strong>"{contractToDelete.title}"</strong> مطمئن هستید؟
              </p>
              <p className="warning-note">
                این عمل قابل بازگشت نیست. تمام اطلاعات این قرارداد حذف خواهد شد.
              </p>
              
              <div className="modal-actions">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setContractToDelete(null);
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
                  حذف قرارداد
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  );
};

export default Contracts;