// src/pages/CompanyDetails.jsx
import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Table from '../components/common/Table';
import useCompanyStore from '../store/useCompanyStore';
import useContractStore from '../store/useContractStore';
import useInvoiceStore from '../store/useInvoiceStore';
import './CompanyDetails.css';

const CompanyDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  
  const { 
    companies, 
    getCompanyById, 
    fetchCompanies, 
    loading: companyLoading,
    deleteCompany 
  } = useCompanyStore();
  
  const { 
    contracts, 
    fetchContracts 
  } = useContractStore();
  
  const { 
    invoices, 
    fetchInvoices 
  } = useInvoiceStore();

  const [company, setCompany] = useState(null);
  const [companyContracts, setCompanyContracts] = useState([]);
  const [companyInvoices, setCompanyInvoices] = useState([]);
  const [activeTab, setActiveTab] = useState('details');
  const [showDeleteModal, setShowDeleteModal] = useState(false);

  useEffect(() => {
    fetchCompanies();
    fetchContracts();
    fetchInvoices();
  }, []);

  useEffect(() => {
    if (companies.length > 0 && id) {
      const foundCompany = getCompanyById(id);
      if (foundCompany) {
        setCompany(foundCompany);
        
        // فیلتر کردن قراردادهای این شرکت
        const filteredContracts = contracts.filter(contract => 
          contract.company_id == id
        );
        setCompanyContracts(filteredContracts);

        // فیلتر کردن فاکتورهای این شرکت
        const filteredInvoices = invoices.filter(invoice => {
          const relatedContract = contracts.find(c => c.id == invoice.contract_id);
          return relatedContract?.company_id == id;
        });
        setCompanyInvoices(filteredInvoices);
      }
    }
  }, [companies, contracts, invoices, id]);

  const handleDelete = async () => {
    try {
      await deleteCompany(id);
      setShowDeleteModal(false);
      navigate('/companies');
    } catch (error) {
      console.error('خطا در حذف شرکت:', error);
      alert('خطا در حذف شرکت');
    }
  };

  const contractColumns = [
    { key: 'title', title: 'عنوان قرارداد' },
    { key: 'amount', title: 'مبلغ', render: (value) => `${value?.toLocaleString('fa-IR')} تومان` },
    { key: 'status', title: 'وضعیت' },
    { 
      key: 'actions', 
      title: 'عملیات',
      render: (_, row) => (
        <Button
          variant="ghost"
          size="small"
          onClick={() => navigate(`/contracts/${row.id}`)}
        >
          مشاهده
        </Button>
      )
    }
  ];

  const invoiceColumns = [
    { key: 'invoice_number', title: 'شماره فاکتور' },
    { key: 'amount', title: 'مبلغ', render: (value) => `${value?.toLocaleString('fa-IR')} تومان` },
    { key: 'status', title: 'وضعیت' },
    { key: 'due_date', title: 'تاریخ سررسید', render: (value) => new Date(value).toLocaleDateString('fa-IR') },
    { 
      key: 'actions', 
      title: 'عملیات',
      render: (_, row) => (
        <Button
          variant="ghost"
          size="small"
          onClick={() => navigate(`/invoices/${row.id}`)}
        >
          مشاهده
        </Button>
      )
    }
  ];

  if (companyLoading) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="loading-spinner"></div>
          <p>در حال بارگذاری...</p>
        </div>
      </Layout>
    );
  }

  if (!company) {
    return (
      <Layout>
        <div className="not-found-container">
          <h2>شرکت یافت نشد</h2>
          <Button onClick={() => navigate('/companies')}>
            بازگشت به لیست شرکت‌ها
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="company-details-page">
        {/* هدر شرکت */}
        <Card className="company-header-card">
          <Card.Body>
            <div className="company-header">
              <div className="company-avatar">
                <span className="avatar-icon">🏢</span>
              </div>
              <div className="company-info">
                <h1 className="company-name">{company.name}</h1>
                <div className="company-meta">
                  <span className="meta-item">
                    <strong>شناسه:</strong> {company.id}
                  </span>
                  <span className="meta-item">
                    <strong>وضعیت:</strong> 
                    <span className={`status-badge ${company.status === 'فعال' ? 'active' : 'inactive'}`}>
                      {company.status}
                    </span>
                  </span>
                </div>
              </div>
              <div className="company-actions">
                <Button
                  variant="outline"
                  onClick={() => navigate(`/companies/${id}/edit`)}
                >
                  ✏️ ویرایش
                </Button>
                <Button
                  variant="danger"
                  onClick={() => setShowDeleteModal(true)}
                >
                  🗑️ حذف
                </Button>
                <Link to="/companies">
                  <Button variant="ghost">
                    ← بازگشت
                  </Button>
                </Link>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* تب‌ها */}
        <div className="company-tabs">
          <button 
            className={`tab-button ${activeTab === 'details' ? 'active' : ''}`}
            onClick={() => setActiveTab('details')}
          >
            اطلاعات شرکت
          </button>
          <button 
            className={`tab-button ${activeTab === 'contracts' ? 'active' : ''}`}
            onClick={() => setActiveTab('contracts')}
          >
            قراردادها ({companyContracts.length})
          </button>
          <button 
            className={`tab-button ${activeTab === 'invoices' ? 'active' : ''}`}
            onClick={() => setActiveTab('invoices')}
          >
            فاکتورها ({companyInvoices.length})
          </button>
        </div>

        {/* محتوای تب‌ها */}
        <div className="tab-content">
          {activeTab === 'details' && (
            <Card>
              <Card.Header title="اطلاعات تماس" />
              <Card.Body>
                <div className="info-grid">
                  <div className="info-section">
                    <h3>اطلاعات عمومی</h3>
                    <div className="info-item">
                      <span className="info-label">ایمیل:</span>
                      <span className="info-value">{company.email || 'ثبت نشده'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">تلفن:</span>
                      <span className="info-value">{company.phone || 'ثبت نشده'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">آدرس:</span>
                      <span className="info-value">{company.address || 'ثبت نشده'}</span>
                    </div>
                  </div>

                  <div className="info-section">
                    <h3>اطلاعات رسمی</h3>
                    <div className="info-item">
                      <span className="info-label">شماره اقتصادی:</span>
                      <span className="info-value">{company.tax_number || 'ثبت نشده'}</span>
                    </div>
                    <div className="info-item">
                      <span className="info-label">شماره ثبت:</span>
                      <span className="info-value">{company.registration_number || 'ثبت نشده'}</span>
                    </div>
                  </div>
                </div>
              </Card.Body>
            </Card>
          )}

          {activeTab === 'contracts' && (
            <Card>
              <Card.Header 
                title="قراردادهای شرکت"
                actions={
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => navigate('/contracts/new')}
                  >
                    + قرارداد جدید
                  </Button>
                }
              />
              <Card.Body>
                {companyContracts.length > 0 ? (
                  <Table
                    columns={contractColumns}
                    data={companyContracts}
                    hoverable
                    striped
                  />
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">📄</div>
                    <h3>هیچ قراردادی یافت نشد</h3>
                    <p>این شرکت هنوز قراردادی ندارد</p>
                    <Button
                      variant="primary"
                      className="mt-4"
                      onClick={() => navigate('/contracts/new')}
                    >
                      ایجاد اولین قرارداد
                    </Button>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}

          {activeTab === 'invoices' && (
            <Card>
              <Card.Header 
                title="فاکتورهای شرکت"
                actions={
                  <Button
                    variant="primary"
                    size="small"
                    onClick={() => navigate('/invoices/new')}
                  >
                    + فاکتور جدید
                  </Button>
                }
              />
              <Card.Body>
                {companyInvoices.length > 0 ? (
                  <Table
                    columns={invoiceColumns}
                    data={companyInvoices}
                    hoverable
                    striped
                  />
                ) : (
                  <div className="empty-state">
                    <div className="empty-icon">🧾</div>
                    <h3>هیچ فاکتوری یافت نشد</h3>
                    <p>این شرکت هنوز فاکتوری ندارد</p>
                  </div>
                )}
              </Card.Body>
            </Card>
          )}
        </div>
      </div>

      {/* مودال حذف */}
      {showDeleteModal && (
        <div className="modal-overlay">
          <div className="modal-content">
            <h3>حذف شرکت</h3>
            <p>آیا از حذف شرکت "{company.name}" مطمئن هستید؟</p>
            <p className="text-muted">این عمل غیرقابل بازگشت است.</p>
            <div className="modal-actions">
              <Button
                variant="outline"
                onClick={() => setShowDeleteModal(false)}
              >
                انصراف
              </Button>
              <Button
                variant="danger"
                onClick={handleDelete}
                loading={companyLoading}
              >
                حذف
              </Button>
            </div>
          </div>
        </div>
      )}
    </Layout>
  );
};

export default CompanyDetails;