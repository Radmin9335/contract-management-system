// src/pages/Invoices/index.jsx
import React, { useEffect, useState } from 'react';
import Layout from "../components/layout/Layout";
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import useInvoiceStore from '../store/useInvoiceStore'; // تغییر داده شد
import './Invoices.css';

const Invoices = () => {
  const { 
    invoices, 
    loading, 
    error, 
    fetchInvoices,
    createInvoice,
    updateInvoice,
    clearError 
  } = useInvoiceStore(); // تغییر داده شد
  
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showInvoiceModal, setShowInvoiceModal] = useState(false);
  const [selectedInvoice, setSelectedInvoice] = useState(null);
  const [paymentModal, setPaymentModal] = useState(false);
  const [paymentAmount, setPaymentAmount] = useState('');
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  useEffect(() => {
    fetchInvoices();
  }, []);

  const formatCurrency = (amount) => {
    if (!amount && amount !== 0) return '۰ ریال';
    return new Intl.NumberFormat('fa-IR').format(amount) + ' ریال';
  };

  const getStatusInfo = (status) => {
    const statusMap = {
      'paid': { 
        text: 'پرداخت شده', 
        color: '#4CAF50', 
        icon: '✅',
        bgColor: '#4CAF5020'
      },
      'pending': { 
        text: 'در انتظار', 
        color: '#FFC107', 
        icon: '⏳',
        bgColor: '#FFC10720'
      },
      'partial': { 
        text: 'قسطی', 
        color: '#0088CC', 
        icon: '💰',
        bgColor: '#0088CC20'
      },
      'cancelled': { 
        text: 'لغو شده', 
        color: '#F44336', 
        icon: '❌',
        bgColor: '#F4433620'
      },
      'پرداخت شده': { 
        text: 'پرداخت شده', 
        color: '#4CAF50', 
        icon: '✅',
        bgColor: '#4CAF5020'
      },
      'در انتظار': { 
        text: 'در انتظار', 
        color: '#FFC107', 
        icon: '⏳',
        bgColor: '#FFC10720'
      },
      'پیش‌نویس': { 
        text: 'پیش‌نویس', 
        color: '#9E9E9E', 
        icon: '📝',
        bgColor: '#9E9E9E20'
      }
    };
    return statusMap[status] || { 
      text: status, 
      color: '#9E9E9E', 
      icon: '📝',
      bgColor: '#9E9E9E20'
    };
  };

  const statusOptions = [
    { value: 'all', label: 'همه وضعیت‌ها' },
    { value: 'paid', label: 'پرداخت شده' },
    { value: 'pending', label: 'در انتظار' },
    { value: 'partial', label: 'قسطی' },
    { value: 'cancelled', label: 'لغو شده' },
  ];

  const filteredInvoices = invoices.filter(invoice => {
    const matchesSearch = 
      invoice.invoice_number?.includes(search) ||
      invoice.title?.includes(search) ||
      invoice.contract?.contract_number?.includes(search);
    
    const matchesStatus = 
      statusFilter === 'all' || 
      invoice.status === statusFilter;
    
    // فیلتر تاریخ
    let matchesDate = true;
    if (fromDate || toDate) {
      const invoiceDate = new Date(invoice.issue_date || invoice.created_at);
      if (fromDate) matchesDate = matchesDate && invoiceDate >= new Date(fromDate);
      if (toDate) matchesDate = matchesDate && invoiceDate <= new Date(toDate);
    }
    
    return matchesSearch && matchesStatus && matchesDate;
  });

  // محاسبه آمار واقعی
  const stats = [
    {
      title: 'کل فاکتورها',
      value: filteredInvoices.length.toString(),
      change: '+۰%',
      icon: '📄',
      color: '#0088CC',
      subtitle: 'فاکتورهای صادر شده'
    },
    {
      title: 'مجموع مبالغ',
      value: formatCurrency(
        filteredInvoices.reduce((sum, inv) => sum + (parseFloat(inv.total_amount) || 0), 0)
      ),
      change: '+۰%',
      icon: '💰',
      color: '#4CAF50',
      subtitle: 'جمع کل فاکتورها'
    },
    {
      title: 'پرداخت شده',
      value: formatCurrency(
        filteredInvoices
          .filter(inv => inv.status === 'paid' || inv.status === 'پرداخت شده')
          .reduce((sum, inv) => sum + (parseFloat(inv.total_amount) || 0), 0)
      ),
      change: '+۰%',
      icon: '✅',
      color: '#9C27B0',
      subtitle: 'مبالغ پرداخت شده'
    },
    {
      title: 'مانده کل',
      value: formatCurrency(
        filteredInvoices.reduce((sum, inv) => {
          const total = parseFloat(inv.total_amount) || 0;
          const paid = parseFloat(inv.paid_amount) || 0;
          return sum + (total - paid);
        }, 0)
      ),
      change: '+۰%',
      icon: '📊',
      color: '#FF9800',
      subtitle: 'بدهی‌های باقی‌مانده'
    },
  ];

  const handleViewInvoice = (invoice) => {
    setSelectedInvoice(invoice);
    setShowInvoiceModal(true);
  };

  const handlePayment = (invoice) => {
    setSelectedInvoice(invoice);
    const remaining = (parseFloat(invoice.total_amount) || 0) - (parseFloat(invoice.paid_amount) || 0);
    setPaymentAmount(remaining.toString());
    setPaymentModal(true);
  };

  const handleSubmitPayment = async () => {
    if (!paymentAmount || isNaN(paymentAmount) || paymentAmount <= 0) {
      alert('لطفا مبلغ معتبر وارد کنید');
      return;
    }
    
    try {
      const paymentData = {
        payment_amount: parseFloat(paymentAmount),
        payment_method: 'cash',
        payment_date: new Date().toISOString().split('T')[0]
      };
      
      await updateInvoice(selectedInvoice.id, {
        ...selectedInvoice,
        payment_amount: (parseFloat(selectedInvoice.paid_amount) || 0) + parseFloat(paymentAmount),
        status: 'paid'
      });
      
      alert('پرداخت با موفقیت ثبت شد');
      setPaymentModal(false);
      setSelectedInvoice(null);
      setPaymentAmount('');
      
      // رفرش لیست
      fetchInvoices();
    } catch (error) {
      alert('خطا در ثبت پرداخت');
      console.error(error);
    }
  };

  const columns = [
    { 
      key: 'invoice_number', 
      title: 'شماره فاکتور',
      render: (value) => (
        <span className="invoice-number-cell">
          {value || '---'}
        </span>
      )
    },
    { 
      key: 'title', 
      title: 'عنوان فاکتور',
      render: (value) => (
        <span className="invoice-title-cell">
          {value || '---'}
        </span>
      )
    },
    { 
      key: 'contract', 
      title: 'قرارداد',
      render: (value, row) => (
        <span className="contract-number-cell">
          {row.contract?.contract_number || '---'}
        </span>
      )
    },
    { 
      key: 'total_amount', 
      title: 'مبلغ کل',
      render: (value) => (
        <span className="amount-cell total">
          {formatCurrency(value)}
        </span>
      )
    },
    { 
      key: 'status', 
      title: 'وضعیت',
      render: (status) => {
        const statusInfo = getStatusInfo(status);
        return (
          <span 
            className="status-badge"
            style={{ 
              backgroundColor: statusInfo.bgColor,
              color: statusInfo.color,
              borderColor: statusInfo.color
            }}
          >
            {statusInfo.icon} {statusInfo.text}
          </span>
        );
      }
    },
    { 
      key: 'issue_date', 
      title: 'تاریخ صدور',
      render: (value) => (
        <span className="date-cell">
          {value ? new Date(value).toLocaleDateString('fa-IR') : '---'}
        </span>
      )
    },
    { 
      key: 'actions', 
      title: 'عملیات',
      render: (_, invoice) => {
        const total = parseFloat(invoice.total_amount) || 0;
        const paid = parseFloat(invoice.paid_amount) || 0;
        const remaining = total - paid;
        
        return (
          <div className="invoice-actions">
            <Button
              variant="ghost"
              size="small"
              onClick={() => handleViewInvoice(invoice)}
              title="مشاهده جزئیات"
              disabled={loading}
            >
              👁️
            </Button>
            {remaining > 0 && (
              <Button
                variant="ghost"
                size="small"
                onClick={() => handlePayment(invoice)}
                title="ثبت پرداخت"
                disabled={loading}
              >
                💰
              </Button>
            )}
            <Button
              variant="ghost"
              size="small"
              onClick={() => window.print()}
              title="چاپ فاکتور"
              disabled={loading}
            >
              🖨️
            </Button>
          </div>
        );
      }
    },
  ];

  const tableData = filteredInvoices.map(invoice => ({
    ...invoice,
    key: invoice.id
  }));

  const handleClearFilters = () => {
    setSearch('');
    setStatusFilter('all');
    setFromDate('');
    setToDate('');
  };

  if (error && invoices.length === 0) {
    return (
      <Layout>
        <div className="error-container">
          <div className="error-icon">⚠️</div>
          <h3>خطا در بارگذاری</h3>
          <p>{error}</p>
          <Button 
            variant="outline" 
            onClick={() => fetchInvoices()}
            className="mt-4"
          >
            تلاش مجدد
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="invoices-page">
        {/* کد باقی مانده بدون تغییر */}
        
        {/* فیلترها */}
        <Card className="filter-card">
          <Card.Body>
            <div className="filter-section">
              <div className="search-container">
                <Input
                  placeholder="جستجوی فاکتور..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="search-input"
                  disabled={loading}
                />
              </div>
              
              <div className="filter-controls">
                <div className="status-filter">
                  <Input
                    label="وضعیت فاکتور"
                    as="select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    options={statusOptions}
                    disabled={loading}
                  />
                </div>
                
                <div className="date-filters">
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
                
                <Button 
                  variant="primary" 
                  onClick={() => fetchInvoices()}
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
          </Card.Body>
        </Card>
        
        {/* بقیه کد بدون تغییر */}
      </div>
    </Layout>
  );
};

export default Invoices;