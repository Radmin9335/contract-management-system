// src/pages/InvoiceForm.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import useInvoiceStore from '../store/useInvoiceStore';
import useContractStore from '../store/useContractStore';
import './InvoiceForm.css';

const InvoiceForm = () => {
  const { id } = useParams(); // برای حالت ویرایش
  const navigate = useNavigate();
  const isEditMode = !!id;

  const { createInvoice, updateInvoice, fetchInvoiceById, loading: invoiceLoading } = useInvoiceStore();
  const { contracts, fetchContracts } = useContractStore();

  const [formData, setFormData] = useState({
    contract_id: '',
    invoice_number: '',
    amount: '',
    description: '',
    due_date: '',
    status: 'در انتظار پرداخت'
  });

  const [errors, setErrors] = useState({});

  useEffect(() => {
    fetchContracts();

    if (isEditMode) {
      loadInvoice();
    }
  }, [id]);

  const loadInvoice = async () => {
    try {
      const invoice = await fetchInvoiceById(id);
      if (invoice) {
        setFormData({
          contract_id: invoice.contract_id || '',
          invoice_number: invoice.invoice_number || '',
          amount: invoice.amount || '',
          description: invoice.description || '',
          due_date: invoice.due_date ? invoice.due_date.split('T')[0] : '',
          status: invoice.status || 'در انتظار پرداخت'
        });
      }
    } catch (error) {
      console.error('خطا در بارگذاری فاکتور:', error);
    }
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

    if (!formData.contract_id) {
      newErrors.contract_id = 'لطفا قرارداد را انتخاب کنید';
    }

    if (!formData.invoice_number) {
      newErrors.invoice_number = 'لطفا شماره فاکتور را وارد کنید';
    }

    if (!formData.amount || parseFloat(formData.amount) <= 0) {
      newErrors.amount = 'لطفا مبلغ معتبر وارد کنید';
    }

    if (!formData.due_date) {
      newErrors.due_date = 'لطفا تاریخ سررسید را انتخاب کنید';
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
        await updateInvoice(id, formData);
      } else {
        await createInvoice(formData);
      }

      navigate('/invoices');
    } catch (error) {
      console.error('خطا در ذخیره فاکتور:', error);
      alert('خطا در ذخیره فاکتور');
    }
  };

  return (
    <Layout>
      <div className="invoice-form-page">
        <Card>
          <Card.Header 
            title={isEditMode ? 'ویرایش فاکتور' : 'ایجاد فاکتور جدید'}
            subtitle={isEditMode ? 'اطلاعات فاکتور را ویرایش کنید' : 'اطلاعات فاکتور جدید را وارد کنید'}
          />
          <Card.Body>
            <form onSubmit={handleSubmit} className="invoice-form">
              <div className="form-grid">
                <div className="form-group">
                  <Input
                    label="شماره فاکتور"
                    name="invoice_number"
                    value={formData.invoice_number}
                    onChange={handleChange}
                    error={errors.invoice_number}
                    placeholder="مثال: INV-2024-001"
                    fullWidth
                    required
                    disabled={invoiceLoading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="قرارداد مرتبط"
                    name="contract_id"
                    as="select"
                    value={formData.contract_id}
                    onChange={handleChange}
                    error={errors.contract_id}
                    options={[
                      { value: '', label: 'انتخاب قرارداد' },
                      ...(contracts.map(contract => ({
                        value: contract.id,
                        label: `${contract.title} - ${contract.company?.name || 'بدون شرکت'}`
                      })))
                    ]}
                    fullWidth
                    required
                    disabled={invoiceLoading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="مبلغ (تومان)"
                    name="amount"
                    type="number"
                    value={formData.amount}
                    onChange={handleChange}
                    error={errors.amount}
                    placeholder="مثال: 5000000"
                    fullWidth
                    required
                    disabled={invoiceLoading}
                  />
                </div>

                <div className="form-group">
                  <Input
                    label="تاریخ سررسید"
                    name="due_date"
                    type="date"
                    value={formData.due_date}
                    onChange={handleChange}
                    error={errors.due_date}
                    fullWidth
                    required
                    disabled={invoiceLoading}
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
                      { value: 'در انتظار پرداخت', label: 'در انتظار پرداخت' },
                      { value: 'پرداخت شده', label: 'پرداخت شده' },
                      { value: 'بخشی پرداخت شده', label: 'بخشی پرداخت شده' },
                      { value: 'منقضی شده', label: 'منقضی شده' },
                      { value: 'لغو شده', label: 'لغو شده' }
                    ]}
                    fullWidth
                    disabled={invoiceLoading}
                  />
                </div>

                <div className="form-group full-width">
                  <Input
                    label="توضیحات"
                    name="description"
                    as="textarea"
                    value={formData.description}
                    onChange={handleChange}
                    placeholder="توضیحات مربوط به فاکتور..."
                    rows={4}
                    fullWidth
                    disabled={invoiceLoading}
                  />
                </div>
              </div>

              <div className="form-actions">
                <Button
                  type="button"
                  variant="outline"
                  onClick={() => navigate('/invoices')}
                  disabled={invoiceLoading}
                >
                  انصراف
                </Button>
                <Button
                  type="submit"
                  variant="primary"
                  loading={invoiceLoading}
                  disabled={invoiceLoading}
                >
                  {isEditMode ? 'ذخیره تغییرات' : 'ایجاد فاکتور'}
                </Button>
              </div>
            </form>
          </Card.Body>
        </Card>
      </div>
    </Layout>
  );
};

export default InvoiceForm;