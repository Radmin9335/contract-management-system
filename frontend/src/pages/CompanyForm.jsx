// src/pages/CompanyForm.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import useCompanyStore from '../store/useCompanyStore';
import './CompanyForm.css';

const CompanyForm = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { createCompany, updateCompany, getCompanyById, loading } = useCompanyStore();

  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    tax_number: '',
    registration_number: '',
    status: 'فعال'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    if (isEditMode) {
      loadCompany();
    }
  }, [id]);

  const loadCompany = () => {
    const company = getCompanyById(id);
    if (company) {
      setFormData({
        name: company.name || '',
        email: company.email || '',
        phone: company.phone || '',
        address: company.address || '',
        tax_number: company.tax_number || '',
        registration_number: company.registration_number || '',
        status: company.status || 'فعال'
      });
    }
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: value
    }));
    
    if (errors[name]) {
      setErrors(prev => ({
        ...prev,
        [name]: ''
      }));
    }
  };

  const validateForm = () => {
    const newErrors = {};

    if (!formData.name.trim()) {
      newErrors.name = 'لطفا نام شرکت را وارد کنید';
    }

    if (formData.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = 'لطفا ایمیل معتبر وارد کنید';
    }

    if (formData.phone && !/^[0-9+\- ]+$/.test(formData.phone)) {
      newErrors.phone = 'لطفا شماره تلفن معتبر وارد کنید';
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
        await updateCompany(id, formData);
      } else {
        await createCompany(formData);
      }

      navigate('/companies');
    } catch (error) {
      console.error('خطا در ذخیره شرکت:', error);
      alert('خطا در ذخیره شرکت');
    }
  };

  return (
    <Layout>
      <div className="company-form-page">
        <Card>
          <Card.Header 
            title={isEditMode ? 'ویرایش شرکت' : 'ایجاد شرکت جدید'}
            subtitle={isEditMode ? 'اطلاعات شرکت را ویرایش کنید' : 'اطلاعات شرکت جدید را وارد کنید'}
          />
          <Card.Body>
            <form onSubmit={handleSubmit} className="company-form">
              <div className="form-grid">
                <div className="form-group">
                  <Input
                    label="نام شرکت *"
                    name="name"
                    value={formData.name}
                    onChange={handleChange}
                    error={errors.name}
                    placeholder="مثال: شرکت تجارت الکترونیک"
                    fullWidth
                    required
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="ایمیل"
                    name="email"
                    type="email"
                    value={formData.email}
                    onChange={handleChange}
                    error={errors.email}
                    placeholder="info@company.com"
                    fullWidth
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="تلفن"
                    name="phone"
                    value={formData.phone}
                    onChange={handleChange}
                    error={errors.phone}
                    placeholder="021-12345678"
                    fullWidth
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="شماره اقتصادی"
                    name="tax_number"
                    value={formData.tax_number}
                    onChange={handleChange}
                    placeholder="1234567890"
                    fullWidth
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="شماره ثبت"
                    name="registration_number"
                    value={formData.registration_number}
                    onChange={handleChange}
                    placeholder="456789"
                    fullWidth
                    disabled={loading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="وضعیت"
                    name="status"
                    as="select"
                    value={formData.status}
                    onChange={handleChange}
                    options={[
                      { value: 'فعال', label: 'فعال' },
                      { value: 'غیرفعال', label: 'غیرفعال' },
                      { value: 'تعلیق', label: 'تعلیق' }
                    ]}
                    fullWidth
                    disabled={loading}
                  />
                </div>

                <div className="form-group full-width">
                  <Input
                    label="آدرس"
                    name="address"
                    as="textarea"
                    value={formData.address}
                    onChange={handleChange}
                    placeholder="آدرس کامل شرکت..."
                    rows={3}
                    fullWidth
                    disabled={loading}
                  />
                </div>
              </div>

              <div className="form-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/companies')}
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
                  {isEditMode ? 'ذخیره تغییرات' : 'ایجاد شرکت'}
                </Button>
              </div>
            </form>
          </Card.Body>
        </Card>
      </div>
    </Layout>
  );
};

export default CompanyForm;