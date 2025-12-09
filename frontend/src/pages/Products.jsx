// src/pages/Products.jsx
import React, { useState, useEffect, useMemo } from 'react';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import Input from '../components/common/Input';
import Table from '../components/common/Table';
import Modal from '../components/common/Modal';
import useProductStore from '../store/useProductStore';
import { useNavigate } from 'react-router-dom';
import './Products.css';

const Products = () => {
  const navigate = useNavigate();
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showFormModal, setShowFormModal] = useState(false);
  const [showDeleteModal, setShowDeleteModal] = useState(false);
  const [editingProduct, setEditingProduct] = useState(null);
  const [productToDelete, setProductToDelete] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    code: '',
    category: 'نرم‌افزار',
    unit_price: '',
    stock_quantity: '',
    description: '',
    is_service: false,
    is_active: true
  });
  const [formErrors, setFormErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  // استفاده از store
  const {
    products = [],
    stats,
    loading,
    error,
    fetchProducts,
    fetchStats,
    deleteProduct,
    createProduct,
    updateProduct,
    clearError
  } = useProductStore();

  // بارگذاری اولیه
  useEffect(() => {
    fetchProducts();
    fetchStats();
  }, []);

  // استخراج دسته‌بندی‌های منحصر به فرد
  const categories = useMemo(() => {
    const uniqueCategories = ['همه', ...new Set(products.map(p => p.category || 'بدون دسته'))];
    return uniqueCategories;
  }, [products]);

  // فیلتر کردن محصولات
  const filteredProducts = useMemo(() => {
    if (!Array.isArray(products)) {
      console.error('products is not an array:', products);
      return [];
    }
    
    return products.filter(product => {
      if (!product) return false;
      
      const matchesSearch = 
        search === '' ||
        (product.name && product.name.toLowerCase().includes(search.toLowerCase())) ||
        (product.code && product.code.toLowerCase().includes(search.toLowerCase())) ||
        (product.description && product.description.toLowerCase().includes(search.toLowerCase()));
      
      const matchesCategory = 
        categoryFilter === 'all' || 
        (product.category === categoryFilter) ||
        (categoryFilter === 'بدون دسته' && !product.category);
      
      const matchesStatus = () => {
        if (statusFilter === 'all') return true;
        if (statusFilter === 'active') return product.is_active === true;
        if (statusFilter === 'inactive') return product.is_active === false;
        return true;
      };
      
      return matchesSearch && matchesCategory && matchesStatus();
    });
  }, [products, search, categoryFilter, statusFilter]);

  const handleFormChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    setFormData(prev => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value
    }));
    
    if (formErrors[name]) {
      setFormErrors(prev => ({ ...prev, [name]: '' }));
    }
  };

  const validateForm = () => {
    const errors = {};
    
    if (!formData.name.trim()) errors.name = 'نام محصول الزامی است';
    if (!formData.code.trim()) errors.code = 'کد محصول الزامی است';
    
    if (!formData.unit_price || isNaN(formData.unit_price) || formData.unit_price < 0) {
      errors.unit_price = 'قیمت معتبر وارد کنید';
    }
    
    if (formData.stock_quantity && (isNaN(formData.stock_quantity) || formData.stock_quantity < 0)) {
      errors.stock_quantity = 'موجودی معتبر وارد کنید';
    }
    
    setFormErrors(errors);
    return Object.keys(errors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) return;

    setIsSubmitting(true);
    
    try {
      const productData = {
        ...formData,
        unit_price: parseFloat(formData.unit_price),
        stock_quantity: parseInt(formData.stock_quantity) || 0,
        is_service: formData.category === 'خدمات',
        description: formData.description || ''
      };

      if (editingProduct) {
        await updateProduct(editingProduct.id, productData);
        alert(`محصول "${formData.name}" با موفقیت ویرایش شد`);
      } else {
        await createProduct(productData);
        alert(`محصول "${formData.name}" با موفقیت ایجاد شد`);
      }
      
      resetForm();
      fetchProducts(); // رفرش لیست
    } catch (error) {
      console.error('Error in handleSubmit:', error);
      alert(error.message || 'خطا در ذخیره اطلاعات محصول');
    } finally {
      setIsSubmitting(false);
    }
  };

  const resetForm = () => {
    setShowFormModal(false);
    setEditingProduct(null);
    setFormData({
      name: '',
      code: '',
      category: 'نرم‌افزار',
      unit_price: '',
      stock_quantity: '',
      description: '',
      is_service: false,
      is_active: true
    });
    setFormErrors({});
  };

  const handleEdit = (product) => {
    setEditingProduct(product);
    setFormData({
      name: product.name || '',
      code: product.code || '',
      category: product.category || 'نرم‌افزار',
      unit_price: product.unit_price || '',
      stock_quantity: product.stock_quantity || '',
      description: product.description || '',
      is_service: product.is_service || false,
      is_active: product.is_active !== undefined ? product.is_active : true
    });
    setShowFormModal(true);
  };

  const handleDeleteClick = (product) => {
    setProductToDelete(product);
    setShowDeleteModal(true);
  };

  const handleDeleteConfirm = async () => {
    if (!productToDelete) return;

    try {
      await deleteProduct(productToDelete.id);
      alert(`محصول "${productToDelete.name}" با موفقیت حذف شد`);
    } catch (error) {
      console.error('Error in handleDeleteConfirm:', error);
      alert(error.message || 'خطا در حذف محصول');
    } finally {
      setShowDeleteModal(false);
      setProductToDelete(null);
    }
  };

  const handleViewDetails = (productId) => {
    navigate(`/products/${productId}`);
  };

  const handleToggleStatus = async (productId, currentStatus) => {
    try {
      await updateProduct(productId, { is_active: !currentStatus });
      fetchProducts();
      alert('وضعیت محصول با موفقیت تغییر کرد');
    } catch (error) {
      console.error('خطا در تغییر وضعیت:', error);
      alert('خطا در تغییر وضعیت محصول');
    }
  };

  const handleClearFilters = () => {
    setSearch('');
    setCategoryFilter('all');
    setStatusFilter('all');
  };

  const handleRetry = () => {
    clearError();
    fetchProducts();
  };

  const getCategoryIcon = (category) => {
    const iconMap = {
      'نرم‌افزار': '💻',
      'سخت‌افزار': '🖥️',
      'خدمات': '🔧',
      'مشاوره': '📊',
      'آموزش': '🎓',
      'طراحی': '🎨',
    };
    return iconMap[category] || '📦';
  };

  const tableColumns = [
    { 
      key: 'name', 
      title: 'نام محصول',
      render: (value, row) => (
        <div className="product-name-cell">
          <div className="product-name">{value || 'بدون نام'}</div>
          <div className="product-meta">
            <span className="product-code">{row.code || 'بدون کد'}</span>
            <span className="product-category">
              {getCategoryIcon(row.category)} {row.category || 'بدون دسته'}
            </span>
          </div>
        </div>
      )
    },
    { 
      key: 'price', 
      title: 'قیمت',
      render: (value) => (
        <span className="price-cell">
          {value ? (
            <>
              <span className="price-value">{parseFloat(value).toLocaleString('fa-IR')}</span>
              <span className="price-currency">تومان</span>
            </>
          ) : 'تعیین نشده'}
        </span>
      )
    },
    { 
  key: 'stock', 
  title: 'موجودی',
  render: (value, row) => (
    <div className="stock-cell">
      <span className={`stock-value ${value === 0 ? 'out-of-stock' : ''}`}>
        {typeof value === 'number' ? value.toLocaleString('fa-IR') + ' عدد' : '---'}
      </span>
    </div>
  )
},
    { 
      key: 'status', 
      title: 'وضعیت',
      render: (_, row) => (
        <div className="status-cell">
          {row.is_active ? (
            <span className="status-badge active">✅ فعال</span>
          ) : (
            <span className="status-badge inactive">⏳ غیرفعال</span>
          )}
        </div>
      )
    },
    { 
      key: 'actions', 
      title: 'عملیات',
      render: (_, row) => (
        <div className="product-actions">
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleViewDetails(row.id)}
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
          
          <Button
            variant="ghost"
            size="small"
            onClick={() => handleToggleStatus(row.id, row.is_active)}
            title={row.is_active ? 'غیرفعال کردن' : 'فعال کردن'}
            className={`action-btn ${row.is_active ? 'warning' : 'success'}`}
          >
            {row.is_active ? '⏸️' : '▶️'}
          </Button>
          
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

  // آمار محصولات
  const productStats = [
    {
      title: 'کل محصولات',
      value: products.length.toString(),
      icon: '📦',
      color: '#0088CC'
    },
    {
      title: 'محصولات فعال',
      value: products.filter(p => p.is_active).length.toString(),
      icon: '✅',
      color: '#4CAF50'
    },
    {
      title: 'موجودی کل',
      value: products
        .filter(p => typeof p.stock_quantity === 'number')
        .reduce((sum, p) => sum + (p.stock_quantity || 0), 0)
        .toLocaleString('fa-IR'),
      icon: '📊',
      color: '#9C27B0'
    },
    {
      title: 'محصولات خدماتی',
      value: products.filter(p => p.is_service).length.toString(),
      icon: '🔧',
      color: '#FF9800'
    }
  ];

  if (loading && products.length === 0) {
    return (
      <Layout>
        <div className="loading-container">
          <div className="spinner"></div>
          <p className="loading-text">در حال بارگذاری محصولات...</p>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="products-page">
        {/* هدر صفحه */}
        <div className="page-header">
          <div className="header-content">
            <div>
              <h1 className="page-title">مدیریت محصولات</h1>
              <p className="page-subtitle">
                ایجاد، ویرایش و مدیریت محصولات و خدمات شما
              </p>
            </div>
            <Button 
              variant="primary" 
              onClick={() => {
                setEditingProduct(null);
                resetForm();
                setShowFormModal(true);
              }}
              disabled={loading}
            >
              📦 محصول جدید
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
        <div className="products-stats">
          {productStats.map((stat, index) => (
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
                  placeholder="جستجو بر اساس نام، کد، دسته‌بندی..."
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  fullWidth
                  disabled={loading}
                />
              </div>
              
              <div className="filter-controls">
                <div className="filter-row">
                  <Input
                    label="دسته‌بندی"
                    as="select"
                    value={categoryFilter}
                    onChange={(e) => setCategoryFilter(e.target.value)}
                    options={[
                      { value: 'all', label: 'همه دسته‌بندی‌ها' },
                      ...categories.filter(cat => cat !== 'همه').map(cat => ({
                        value: cat,
                        label: cat
                      }))
                    ]}
                    disabled={loading}
                  />
                  
                  <Input
                    label="وضعیت"
                    as="select"
                    value={statusFilter}
                    onChange={(e) => setStatusFilter(e.target.value)}
                    options={[
                      { value: 'all', label: 'همه وضعیت‌ها' },
                      { value: 'active', label: 'فعال' },
                      { value: 'inactive', label: 'غیرفعال' }
                    ]}
                    disabled={loading}
                  />
                </div>
                
                <div className="filter-buttons">
                  <Button 
                    variant="primary" 
                    onClick={() => fetchProducts()}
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

        {/* جدول محصولات */}
        <Card>
          <Card.Header
            title="لیست محصولات"
            subtitle={`${filteredProducts.length} محصول یافت شد`}
            actions={
              <div className="header-actions">
                <Button 
                  variant="outline" 
                  size="small"
                  onClick={() => alert('گزارش آماده شد. در حالت واقعی فایل دانلود می‌شود.')}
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
            {filteredProducts.length > 0 ? (
              <Table
                columns={tableColumns}
                data={filteredProducts.map(product => ({ 
                  ...product, 
                  key: product.id || Math.random() 
                }))}
                loading={loading}
                hoverable
                striped
                className="products-table"
              />
            ) : (
              <div className="empty-state">
                <div className="empty-icon">📦</div>
                <h3>محصولی یافت نشد</h3>
                <p>
                  {search || categoryFilter !== 'all' || statusFilter !== 'all'
                    ? 'محصولی با این فیلترها یافت نشد' 
                    : 'هنوز هیچ محصولی ثبت نشده است'
                  }
                </p>
                <Button 
                  variant="primary" 
                  onClick={() => {
                    setEditingProduct(null);
                    resetForm();
                    setShowFormModal(true);
                  }}
                  className="mt-4"
                  disabled={loading}
                >
                  📦 ایجاد اولین محصول
                </Button>
              </div>
            )}
          </Card.Body>
        </Card>

        {/* مودال فرم محصول */}
        <Modal
          isOpen={showFormModal}
          onClose={resetForm}
          title={editingProduct ? `ویرایش محصول "${editingProduct.name}"` : 'ایجاد محصول جدید'}
          size="lg"
        >
          <form onSubmit={handleSubmit}>
            <div className="form-grid">
              <Input
                label="نام محصول *"
                name="name"
                value={formData.name}
                onChange={handleFormChange}
                placeholder="نام محصول"
                error={formErrors.name}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="کد محصول *"
                name="code"
                value={formData.code}
                onChange={handleFormChange}
                placeholder="کد محصول (مثال: PRD-001)"
                error={formErrors.code}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="دسته‌بندی"
                name="category"
                as="select"
                value={formData.category}
                onChange={handleFormChange}
                options={[
                  { value: 'نرم‌افزار', label: 'نرم‌افزار' },
                  { value: 'سخت‌افزار', label: 'سخت‌افزار' },
                  { value: 'خدمات', label: 'خدمات' },
                  { value: 'مشاوره', label: 'مشاوره' },
                  { value: 'آموزش', label: 'آموزش' },
                  { value: 'طراحی', label: 'طراحی' },
                  { value: 'بدون دسته', label: 'بدون دسته' }
                ]}
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="قیمت (تومان) *"
                name="unit_price"
                type="number"
                value={formData.unit_price}
                onChange={handleFormChange}
                placeholder="قیمت محصول"
                error={formErrors.unit_price}
                required
                fullWidth
                disabled={isSubmitting}
              />
              
              <Input
                label="موجودی اولیه"
                name="stock_quantity"
                type="number"
                value={formData.stock_quantity}
                onChange={handleFormChange}
                placeholder="تعداد موجودی"
                error={formErrors.stock_quantity}
                fullWidth
                disabled={isSubmitting || formData.category === 'خدمات'}
              />
              
              <Input
                label="وضعیت"
                name="is_active"
                as="select"
                value={formData.is_active ? 'true' : 'false'}
                onChange={(e) => setFormData(prev => ({
                  ...prev,
                  is_active: e.target.value === 'true'
                }))}
                options={[
                  { value: 'true', label: 'فعال' },
                  { value: 'false', label: 'غیرفعال' }
                ]}
                fullWidth
                disabled={isSubmitting}
              />
              
              <div className="form-col-span-2">
                <Input
                  label="توضیحات"
                  name="description"
                  value={formData.description}
                  onChange={handleFormChange}
                  placeholder="توضیحات تکمیلی درباره محصول"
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
                {editingProduct ? '💾 ذخیره تغییرات' : '📦 ایجاد محصول'}
              </Button>
            </div>
          </form>
        </Modal>

        {/* مودال تأیید حذف */}
        <Modal
          isOpen={showDeleteModal}
          onClose={() => {
            setShowDeleteModal(false);
            setProductToDelete(null);
          }}
          title="تأیید حذف محصول"
        >
          {productToDelete && (
            <div className="delete-confirm">
              <div className="warning-icon">⚠️</div>
              <p className="warning-text">
                آیا از حذف محصول <strong>"{productToDelete.name}"</strong> مطمئن هستید؟
              </p>
              <p className="warning-note">
                این عمل قابل بازگشت نیست. تمام اطلاعات این محصول حذف خواهد شد.
              </p>
              
              <div className="modal-actions">
                <Button 
                  variant="outline" 
                  onClick={() => {
                    setShowDeleteModal(false);
                    setProductToDelete(null);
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
                  حذف محصول
                </Button>
              </div>
            </div>
          )}
        </Modal>
      </div>
    </Layout>
  );
};

export default Products;