// src/components/AdvancedFilter.jsx
import React, { useState } from 'react';
import AsyncSelect from './AsyncSelect';

const AdvancedFilter = ({ onFilter, initialFilters = {} }) => {
  const [filters, setFilters] = useState({
    search_text: '',
    min_amount: '',
    max_amount: '',
    created_at_from: '',
    created_at_to: '',
    start_date_from: '',
    start_date_to: '',
    end_date_from: '',
    end_date_to: '',
    company_id: '',
    contract_type: '',
    status: '',
    supervisor_unit: '',
    purchased_product: '',
    warranty_type: '',
    has_final_settlement: '',
    needs_renewal: '',
    needs_permit: '',
    is_sent_via_post: '',
    // فیلترهای جدید تاریخ
    warranty_start_from: '',
    warranty_start_to: '',
    warranty_end_from: '',
    warranty_end_to: '',
    renewal_start_from: '',
    renewal_start_to: '',
    renewal_end_from: '',
    renewal_end_to: '',
    ...initialFilters
  });

  // توابع دریافت داده برای AsyncSelect
  const fetchCompaniesForFilter = async () => {
    try {
      // TODO: API واقعی
      const mockCompanies = [
        { value: '', label: 'همه شرکت‌ها' },
        { value: 'توانیر', label: 'توانیر' },
        { value: 'مپنا', label: 'مپنا' },
        { value: 'ایران خودرو', label: 'ایران خودرو' },
        { value: 'سایپا', label: 'سایپا' },
        { value: 'فولاد مبارکه', label: 'فولاد مبارکه' },
        { value: 'نفت پارس', label: 'نفت پارس' }
      ];
      return mockCompanies;
    } catch (error) {
      console.error('خطا در دریافت لیست شرکت‌ها:', error);
      return [];
    }
  };

  const fetchContractTypesForFilter = async () => {
    const mockTypes = [
      { value: '', label: 'همه انواع' },
      { value: 'خرید', label: 'خرید' },
      { value: 'فروش', label: 'فروش' },
      { value: 'پیمانکاری', label: 'پیمانکاری' },
      { value: 'خدماتی', label: 'خدماتی' },
      { value: 'پشتیبانی', label: 'پشتیبانی' },
      { value: 'مشاوره', label: 'مشاوره' }
    ];
    return mockTypes;
  };

  const fetchStatusesForFilter = async () => {
    const mockStatuses = [
      { value: '', label: 'همه وضعیت‌ها' },
      { value: 'پیش نویس', label: 'پیش نویس' },
      { value: 'ارسال شده', label: 'ارسال شده' },
      { value: 'در حال بررسی', label: 'در حال بررسی' },
      { value: 'تایید شده', label: 'تایید شده' },
      { value: 'اجرا شده', label: 'اجرا شده' },
      { value: 'پایان یافته', label: 'پایان یافته' }
    ];
    return mockStatuses;
  };

  const fetchProductsForFilter = async () => {
    const mockProducts = [
      { value: '', label: 'همه محصولات' },
      { value: 'ESB', label: 'ESB' },
      { value: 'ERP', label: 'ERP' },
      { value: 'CRM', label: 'CRM' },
      { value: 'HRM', label: 'HRM' },
      { value: 'نرم افزار 360 درجه', label: 'نرم افزار 360 درجه' },
      { value: 'سیستم مالی', label: 'سیستم مالی' }
    ];
    return mockProducts;
  };

  const fetchWarrantyTypesForFilter = async () => {
    const mockWarrantyTypes = [
      { value: '', label: 'همه انواع ضمانت' },
      { value: 'سفته', label: 'سفته' },
      { value: 'چک', label: 'چک' },
      { value: 'ضمانت نامه بانکی', label: 'ضمانت نامه بانکی' },
      { value: 'سایر', label: 'سایر' }
    ];
    return mockWarrantyTypes;
  };

  // توابع Boolean
  const fetchBooleanOptions = async () => {
    return [
      { value: '', label: 'همه' },
      { value: 'true', label: 'بله' },
      { value: 'false', label: 'خیر' }
    ];
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    
    if (type === 'checkbox') {
      setFilters(prev => ({ ...prev, [name]: checked }));
    } else {
      setFilters(prev => ({ ...prev, [name]: value }));
    }
  };

  const handleAsyncSelectChange = (fieldName) => (e) => {
    const value = e.target.value;
    setFilters(prev => ({ ...prev, [fieldName]: value }));
  };

  // فرمت اعداد
  const formatNumber = (num) => {
    if (!num) return '';
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  const handleAmountChange = (e) => {
    const { name, value } = e.target;
    const numericValue = value.replace(/[^0-9]/g, '');
    setFilters(prev => ({
      ...prev,
      [name]: numericValue
    }));
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    
    // حذف فیلدهای خالی
    const cleanFilters = Object.fromEntries(
      Object.entries(filters).filter(([_, v]) => v !== '')
    );
    
    onFilter(cleanFilters);
  };

  const handleReset = () => {
    const resetFilters = {
      search_text: '',
      min_amount: '',
      max_amount: '',
      start_date_from: '',
      start_date_to: '',
      end_date_from: '',
      end_date_to: '',
      company_id: '',
      contract_type: '',
      status: '',
      supervisor_unit: '',
      purchased_product: '',
      warranty_type: '',
      has_final_settlement: '',
      needs_renewal: '',
      needs_permit: '',
      is_sent_via_post: '',
      warranty_start_from: '',
      warranty_start_to: '',
      warranty_end_from: '',
      warranty_end_to: '',
      renewal_start_from: '',
      renewal_start_to: '',
      renewal_end_from: '',
      renewal_end_to: ''
    };
    
    setFilters(resetFilters);
    onFilter({});
  };

  // تابع کمکی برای نمایش تاریخ فارسی
  const formatDateForDisplay = (date) => {
    if (!date) return '';
    return date; // تاریخ شمسی
  };

  // بررسی آیا فیلتر فعال وجود دارد
  const hasActiveFilters = () => {
    return Object.values(filters).some(value => 
      value !== '' && value !== false && value !== null && value !== undefined
    );
  };

  // تعداد فیلترهای فعال
  const activeFilterCount = Object.values(filters).filter(value => 
    value !== '' && value !== false && value !== null && value !== undefined
  ).length;

  return (
    <div className="card mb-6">
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <h2 className="text-lg font-semibold text-gray-900">فیلتر پیشرفته قراردادها</h2>
          {activeFilterCount > 0 && (
            <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-sm font-medium">
              {activeFilterCount} فیلتر فعال
            </span>
          )}
        </div>
        <button
          type="button"
          onClick={handleReset}
          className="text-sm text-red-600 hover:text-red-800 flex items-center gap-1"
        >
          <span>🗑️</span>
          پاک کردن همه فیلترها
        </button>
      </div>

      <form onSubmit={handleSubmit} className="space-y-6">
        {/* بخش جستجوی عمومی */}
        <div className="bg-gray-50 p-4 rounded-lg">
          <h3 className="text-sm font-medium text-gray-700 mb-3">جستجوی عمومی</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="form-label">جستجو در همه فیلدها</label>
              <input
                type="text"
                name="search_text"
                value={filters.search_text}
                onChange={handleChange}
                className="input-field"
                placeholder="جستجو در موضوع، شماره، شرکت و..."
              />
            </div>
            <div>
              <label className="form-label">واحد ناظر</label>
              <input
                type="text"
                name="supervisor_unit"
                value={filters.supervisor_unit}
                onChange={handleChange}
                className="input-field"
                placeholder="نام واحد ناظر"
              />
            </div>
          </div>
        </div>

        {/* بخش اطلاعات اصلی */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* شرکت */}
          <div>
            <label className="form-label">شرکت</label>
            <AsyncSelect
              name="company_id"
              value={filters.company_id}
              onChange={handleAsyncSelectChange('company_id')}
              loadOptions={fetchCompaniesForFilter}
              placeholder="انتخاب شرکت..."
            />
          </div>

          {/* نوع قرارداد */}
          <div>
            <label className="form-label">نوع قرارداد</label>
            <AsyncSelect
              name="contract_type"
              value={filters.contract_type}
              onChange={handleAsyncSelectChange('contract_type')}
              loadOptions={fetchContractTypesForFilter}
              placeholder="انتخاب نوع..."
            />
          </div>

          {/* وضعیت */}
          <div>
            <label className="form-label">وضعیت قرارداد</label>
            <AsyncSelect
              name="status"
              value={filters.status}
              onChange={handleAsyncSelectChange('status')}
              loadOptions={fetchStatusesForFilter}
              placeholder="انتخاب وضعیت..."
            />
          </div>

          {/* محصول */}
          <div>
            <label className="form-label">محصول</label>
            <AsyncSelect
              name="purchased_product"
              value={filters.purchased_product}
              onChange={handleAsyncSelectChange('purchased_product')}
              loadOptions={fetchProductsForFilter}
              placeholder="انتخاب محصول..."
            />
          </div>

          {/* نوع ضمانت */}
          <div>
            <label className="form-label">نوع ضمانت</label>
            <AsyncSelect
              name="warranty_type"
              value={filters.warranty_type}
              onChange={handleAsyncSelectChange('warranty_type')}
              loadOptions={fetchWarrantyTypesForFilter}
              placeholder="انتخاب نوع ضمانت..."
            />
          </div>

          {/* مبلغ */}
          <div>
            <label className="form-label">مبلغ از (ریال)</label>
            <input
              type="text"
              name="min_amount"
              value={formatNumber(filters.min_amount)}
              onChange={handleAmountChange}
              className="input-field text-left"
              placeholder="حداقل مبلغ"
              dir="ltr"
            />
          </div>

          <div>
            <label className="form-label">مبلغ تا (ریال)</label>
            <input
              type="text"
              name="max_amount"
              value={formatNumber(filters.max_amount)}
              onChange={handleAmountChange}
              className="input-field text-left"
              placeholder="حداکثر مبلغ"
              dir="ltr"
            />
          </div>
        </div>

        {/* بخش تاریخ‌های قرارداد */}
        <div className="bg-blue-50 p-4 rounded-lg border border-blue-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <span>📅</span>
            فیلتر بر اساس تاریخ‌های قرارداد
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="form-label text-sm">تاریخ شروع از</label>
              <input
                type="text"
                name="start_date_from"
                value={filters.start_date_from}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1403/01/01"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">تاریخ شروع تا</label>
              <input
                type="text"
                name="start_date_to"
                value={filters.start_date_to}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1403/12/29"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">تاریخ پایان از</label>
              <input
                type="text"
                name="end_date_from"
                value={filters.end_date_from}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1403/01/01"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">تاریخ پایان تا</label>
              <input
                type="text"
                name="end_date_to"
                value={filters.end_date_to}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1403/12/29"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        {/* بخش تاریخ‌های گارانتی */}
        <div className="bg-green-50 p-4 rounded-lg border border-green-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <span>🛡️</span>
            فیلتر بر اساس تاریخ‌های گارانتی
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="form-label text-sm">شروع گارانتی از</label>
              <input
                type="text"
                name="warranty_start_from"
                value={filters.warranty_start_from}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1405/01/01"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">شروع گارانتی تا</label>
              <input
                type="text"
                name="warranty_start_to"
                value={filters.warranty_start_to}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1405/12/29"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">پایان گارانتی از</label>
              <input
                type="text"
                name="warranty_end_from"
                value={filters.warranty_end_from}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1405/01/01"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">پایان گارانتی تا</label>
              <input
                type="text"
                name="warranty_end_to"
                value={filters.warranty_end_to}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1405/12/29"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        {/* بخش تاریخ‌های تمدید */}
        <div className="bg-yellow-50 p-4 rounded-lg border border-yellow-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3 flex items-center gap-2">
            <span>🔄</span>
            فیلتر بر اساس تاریخ‌های تمدید
          </h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="form-label text-sm">شروع تمدید از</label>
              <input
                type="text"
                name="renewal_start_from"
                value={filters.renewal_start_from}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1404/01/01"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">شروع تمدید تا</label>
              <input
                type="text"
                name="renewal_start_to"
                value={filters.renewal_start_to}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1404/12/29"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">پایان تمدید از</label>
              <input
                type="text"
                name="renewal_end_from"
                value={filters.renewal_end_from}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1404/01/01"
                dir="ltr"
              />
            </div>
            <div>
              <label className="form-label text-sm">پایان تمدید تا</label>
              <input
                type="text"
                name="renewal_end_to"
                value={filters.renewal_end_to}
                onChange={handleChange}
                className="input-field text-sm"
                placeholder="1404/12/29"
                dir="ltr"
              />
            </div>
          </div>
        </div>

        {/* بخش گزینه‌های بولی */}
        <div className="bg-purple-50 p-4 rounded-lg border border-purple-200">
          <h3 className="text-sm font-medium text-gray-700 mb-3">گزینه‌های ویژه</h3>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <div>
              <label className="form-label text-sm">دارای مفاصا حساب</label>
              <AsyncSelect
                name="has_final_settlement"
                value={filters.has_final_settlement}
                onChange={handleAsyncSelectChange('has_final_settlement')}
                loadOptions={fetchBooleanOptions}
                placeholder="انتخاب..."
              />
            </div>
            <div>
              <label className="form-label text-sm">نیاز به تمدید</label>
              <AsyncSelect
                name="needs_renewal"
                value={filters.needs_renewal}
                onChange={handleAsyncSelectChange('needs_renewal')}
                loadOptions={fetchBooleanOptions}
                placeholder="انتخاب..."
              />
            </div>
            <div>
              <label className="form-label text-sm">نیاز به مجوز</label>
              <AsyncSelect
                name="needs_permit"
                value={filters.needs_permit}
                onChange={handleAsyncSelectChange('needs_permit')}
                loadOptions={fetchBooleanOptions}
                placeholder="انتخاب..."
              />
            </div>
            <div>
              <label className="form-label text-sm">ارسال پستی</label>
              <AsyncSelect
                name="is_sent_via_post"
                value={filters.is_sent_via_post}
                onChange={handleAsyncSelectChange('is_sent_via_post')}
                loadOptions={fetchBooleanOptions}
                placeholder="انتخاب..."
              />
            </div>
          </div>
        </div>

        {/* خلاصه فیلترهای فعال */}
        {hasActiveFilters() && (
          <div className="bg-gray-50 p-4 rounded-lg border border-gray-200">
            <h3 className="text-sm font-medium text-gray-700 mb-2">فیلترهای فعال:</h3>
            <div className="flex flex-wrap gap-2">
              {filters.search_text && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  🔍 {filters.search_text}
                </span>
              )}
              {filters.min_amount && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                  💰 از: {formatNumber(filters.min_amount)} ریال
                </span>
              )}
              {filters.max_amount && (
                <span className="px-3 py-1 bg-green-100 text-green-800 rounded-full text-xs">
                  💰 تا: {formatNumber(filters.max_amount)} ریال
                </span>
              )}
              {filters.company_id && (
                <span className="px-3 py-1 bg-purple-100 text-purple-800 rounded-full text-xs">
                  🏢 {filters.company_id}
                </span>
              )}
              {filters.contract_type && (
                <span className="px-3 py-1 bg-yellow-100 text-yellow-800 rounded-full text-xs">
                  📄 {filters.contract_type}
                </span>
              )}
              {filters.status && (
                <span className="px-3 py-1 bg-red-100 text-red-800 rounded-full text-xs">
                  📊 {filters.status}
                </span>
              )}
              {filters.start_date_from && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  📅 شروع از: {formatDateForDisplay(filters.start_date_from)}
                </span>
              )}
              {filters.end_date_to && (
                <span className="px-3 py-1 bg-blue-100 text-blue-800 rounded-full text-xs">
                  📅 پایان تا: {formatDateForDisplay(filters.end_date_to)}
                </span>
              )}
              {/* می‌توانید بقیه فیلترها را هم اضافه کنید */}
            </div>
          </div>
        )}

        {/* دکمه‌ها */}
        <div className="flex items-center space-x-4 space-x-reverse pt-4 border-t">
          <button
            type="submit"
            className="btn-primary px-8 flex items-center gap-2"
          >
            <span>🔍</span>
            اعمال فیلتر
          </button>
          
          <button
            type="button"
            onClick={handleReset}
            className="btn-secondary flex items-center gap-2"
          >
            <span>🔄</span>
            بازنشانی
          </button>

          <button
            type="button"
            onClick={() => {
              // نمایش فیلترهای فعلی در کنسول
              console.log('فیلترهای فعلی:', filters);
            }}
            className="btn-secondary flex items-center gap-2"
          >
            <span>👁️</span>
            مشاهده فیلترها
          </button>
        </div>
      </form>
    </div>
  );
};

export default AdvancedFilter;