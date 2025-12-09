// src/pages/ContractForm.jsx
import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import useContractStore from '../store/useContractStore';
import useCompanyStore from '../store/useCompanyStore';
import './ContractForm.css';

const ContractForm = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;
  
  const { createContract, updateContract, loading: contractLoading } = useContractStore();
  const { companies, fetchCompanies, loading: companyLoading } = useCompanyStore();

  // حالت‌های اصلی فرم
  const [formData, setFormData] = useState({
    // اطلاعات پایه
    title: '',
    company_id: '',
    contract_number: '',
    description: '',
    type: 'خدماتی',
    status: 'در انتظار تایید',
    
    // تاریخ‌ها
    start_date: '',
    end_date: '',
    
    // مبالغ
    amount: '',
    
    // اطلاعات اضافی (اختیاری)
    warranty_start_date: '',
    warranty_end_date: '',
    warranty_type: '',
    notes: ''
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchCompanies();
    
    if (isEditMode) {
      // در حالت واقعی از API بگیرید
      // برای حال حاضر از mock data استفاده می‌کنیم
      loadMockContract();
    }
  }, [id]);

  const loadMockContract = () => {
    const mockContract = {
      title: 'قرارداد پشتیبانی نرم‌افزار',
      company_id: '1',
      contract_number: `CNT-1403-${(parseInt(id) || 1).toString().padStart(3, '0')}`,
      description: 'پشتیبانی و نگهداری سامانه مدیریت قراردادها به مدت یک سال',
      type: 'خدماتی',
      status: 'فعال',
      start_date: '2024-01-15',
      end_date: '2024-12-29',
      amount: '2000000000',
      warranty_start_date: '2024-01-15',
      warranty_end_date: '2024-12-29',
      warranty_type: 'سفته',
      notes: 'این قرارداد برای پشتیبانی سالیانه سیستم می‌باشد.'
    };
    
    setFormData(mockContract);
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    // پاک کردن خطای فیلد
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.title.trim()) {
      newErrors.title = 'لطفا عنوان قرارداد را وارد کنید';
    }

    if (!formData.company_id) {
      newErrors.company_id = 'لطفا شرکت را انتخاب کنید';
    }

    if (!formData.contract_number) {
      newErrors.contract_number = 'لطفا شماره قرارداد را وارد کنید';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'لطفا مبلغ معتبر وارد کنید';
    }

    if (!formData.start_date) {
      newErrors.start_date = 'لطفا تاریخ شروع را انتخاب کنید';
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) {
      return;
    }

    try {
      if (isEditMode) {
        await updateContract(id, formData);
      } else {
        await createContract(formData);
      }

      navigate('/contracts');
    } catch (error) {
      console.error('خطا در ذخیره قرارداد:', error);
      alert('خطا در ذخیره قرارداد');
    }
  };

  const formatCurrency = (amount) => {
    if (!amount) return '۰ ریال';
    return new Intl.NumberFormat('fa-IR').format(amount) + ' ریال';
  };

  const loading = contractLoading || companyLoading;

  return (
    <Layout>
      <div className="contract-form-page">
        <Card>
          <Card.Header 
            title={isEditMode ? 'ویرایش قرارداد' : 'ایجاد قرارداد جدید'}
            subtitle={isEditMode ? 'اطلاعات قرارداد را ویرایش کنید' : 'اطلاعات قرارداد جدید را وارد کنید'}
          />
          <Card.Body>
            <form onSubmit={handleSubmit} className="contract-form">
              <div className="form-grid">
                {/* عنوان قرارداد */}
                <div className="form-group">
                  <Input
                    label="عنوان قرارداد *"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    error={errors.title}
                    placeholder="مثال: پشتیبانی نرم‌افزار"
                    fullWidth
                    required
                    disabled={loading}
                  />
                </div>

                {/* شرکت */}
                <div className="form-group">
                  <label className="form-label">شرکت *</label>
                  <Input
                    name="company_id"
                    as="select"
                    value={formData.company_id}
                    onChange={handleChange}
                    error={errors.company_id}
                    options={[
                      { value: '', label: 'انتخاب شرکت' },
                      ...(companies.map(company => ({
                        value: company.id,
                        label: company.name || company.title
                      })))
                    ]}
                    fullWidth
                    required
                    disabled={loading}
                  />
                </div>

                {/* شماره قرارداد */}
                <div className="form-group">
                  <Input
                    label="شماره قرارداد *"
                    name="contract_number"
                    value={formData.contract_number}
                    onChange={handleChange}
                    error={errors.contract_number}
                    placeholder="مثال: CNT-1403-001"
                    fullWidth
                    required
                    disabled={loading}
                  />
                </div>

                {/* نوع قرارداد */}
                <div className="form-group">
                  <label className="form-label">نوع قرارداد</label>
                  <Input
                    name="type"
                    as="select"
                    value={formData.type}
                    onChange={handleChange}
                    options={[
                      { value: 'خدماتی', label: 'خدماتی' },
                      { value: 'خرید', label: 'خرید' },
                      { value: 'فروش', label: 'فروش' },
                      { value: 'پیمانکاری', label: 'پیمانکاری' },
                      { value: 'پشتیبانی', label: 'پشتیبانی' },
                      { value: 'مشاوره', label: 'مشاوره' }
                    ]}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                {/* مبلغ قرارداد */}
                <div className="form-group">
                  <Input
                    label="مبلغ قرارداد (ریال) *"
                    name="amount"
                    type="number"
                    value={formData.amount}
                    onChange={handleChange}
                    error={errors.amount}
                    placeholder="2000000000"
                    fullWidth
                    required
                    disabled={loading}
                  />
                  {formData.amount && (
                    <div className="text-sm text-gray-500 mt-1">
                      نمایش: {formatCurrency(formData.amount)}
                    </div>
                  )}
                </div>

                {/* وضعیت قرارداد */}
                <div className="form-group">
                  <label className="form-label">وضعیت قرارداد</label>
                  <Input
                    name="status"
                    as="select"
                    value={formData.status}
                    onChange={handleChange}
                    options={[
                      { value: 'در انتظار تایید', label: 'در انتظار تایید' },
                      { value: 'فعال', label: 'فعال' },
                      { value: 'پیش‌نویس', label: 'پیش‌نویس' },
                      { value: 'منقضی', label: 'منقضی' },
                      { value: 'لغو شده', label: 'لغو شده' }
                    ]}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                {/* تاریخ شروع */}
                <div className="form-group">
                  <Input
                    label="تاریخ شروع *"
                    name="start_date"
                    type="date"
                    value={formData.start_date}
                    onChange={handleChange}
                    error={errors.start_date}
                    fullWidth
                    required
                    disabled={loading}
                  />
                </div>

                {/* تاریخ پایان */}
                <div className="form-group">
                  <Input
                    label="تاریخ پایان"
                    name="end_date"
                    type="date"
                    value={formData.end_date}
                    onChange={handleChange}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                {/* نوع ضمانت */}
                <div className="form-group">
                  <label className="form-label">نوع ضمانت</label>
                  <Input
                    name="warranty_type"
                    as="select"
                    value={formData.warranty_type}
                    onChange={handleChange}
                    options={[
                      { value: '', label: 'انتخاب کنید' },
                      { value: 'سفته', label: 'سفته' },
                      { value: 'چک', label: 'چک' },
                      { value: 'ضمانت نامه بانکی', label: 'ضمانت نامه بانکی' },
                      { value: 'سایر', label: 'سایر' }
                    ]}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                {/* تاریخ شروع گارانتی */}
                <div className="form-group">
                  <Input
                    label="تاریخ شروع گارانتی"
                    name="warranty_start_date"
                    type="date"
                    value={formData.warranty_start_date}
                    onChange={handleChange}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                {/* تاریخ پایان گارانتی */}
                <div className="form-group">
                  <Input
                    label="تاریخ پایان گارانتی"
                    name="warranty_end_date"
                    type="date"
                    value={formData.warranty_end_date}
                    onChange={handleChange}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                {/* توضیحات */}
                <div className="form-group full-width">
                  <Input
                    label="توضیحات قرارداد"
                    name="description"
                    as="textarea"
                    value={formData.description}
                    onChange={handleChange}
                    rows={4}
                    fullWidth
                    disabled={loading}
                    placeholder="توضیحات کامل در مورد قرارداد..."
                  />
                </div>

                {/* یادداشت‌ها */}
                <div className="form-group full-width">
                  <Input
                    label="یادداشت‌های اضافی"
                    name="notes"
                    as="textarea"
                    value={formData.notes}
                    onChange={handleChange}
                    rows={3}
                    fullWidth
                    disabled={loading}
                    placeholder="هرگونه یادداشت یا نکته اضافی..."
                  />
                </div>
              </div>

              <div className="form-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/contracts')}
                  disabled={loading}
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={loading}
                  disabled={loading}
                >
                  {isEditMode ? 'ذخیره تغییرات' : 'ایجاد قرارداد'}
                </Button>
              </div>
            </form>
          </Card.Body>
        </Card>

        {/* خلاصه اطلاعات */}
        <Card className="mt-6 bg-blue-50 border-blue-200">
          <Card.Header title="خلاصه اطلاعات وارد شده" />
          <Card.Body>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <p className="text-sm text-gray-600">عنوان: <span className="font-medium">{formData.title || '---'}</span></p>
                <p className="text-sm text-gray-600">شماره قرارداد: <span className="font-medium">{formData.contract_number || '---'}</span></p>
                <p className="text-sm text-gray-600">شرکت: <span className="font-medium">
                  {companies.find(c => c.id == formData.company_id)?.name || '---'}
                </span></p>
              </div>
              <div className="space-y-2">
                <p className="text-sm text-gray-600">مبلغ: <span className="font-medium">{formData.amount ? formatCurrency(formData.amount) : '---'}</span></p>
                <p className="text-sm text-gray-600">تاریخ شروع: <span className="font-medium">{formData.start_date || '---'}</span></p>
                <p className="text-sm text-gray-600">وضعیت: <span className="font-medium">{formData.status || '---'}</span></p>
              </div>
            </div>
          </Card.Body>
        </Card>
      </div>
    </Layout>
  );
};

export default ContractForm;