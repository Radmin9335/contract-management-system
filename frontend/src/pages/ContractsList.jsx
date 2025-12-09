// src/pages/ContractsList.jsx
import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { toast } from 'react-hot-toast';
import AdvancedFilter from '../components/AdvancedFilter';

const ContractsList = () => {
  const [contracts, setContracts] = useState([]);
  const [filteredContracts, setFilteredContracts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [currentFilters, setCurrentFilters] = useState({});

  // دریافت لیست قراردادها
  useEffect(() => {
    fetchContracts();
  }, []);

  const fetchContracts = async () => {
    setLoading(true);
    try {
      // TODO: API واقعی
      const mockContracts = [
        {
          id: 1,
          company_name: 'توانیر',
          contract_number: '140220099',
          contract_subject: 'پشتیبانی ماژول نرم افزار 360 درجه',
          contract_type: 'خرید',
          contract_status: 'پیش نویس',
          contract_start_date: '1402/01/01',
          contract_end_date: '1402/12/29',
          contract_amount: '12000000',
          purchased_product: 'ESB',
          warranty_start_date: '1405/01/01',
          warranty_end_date: '1405/06/30',
          has_final_settlement: false,
          needs_renewal: true,
          needs_permit: true,
          is_sent_via_post: true
        },
        {
          id: 2,
          company_name: 'مپنا',
          contract_number: '140220100',
          contract_subject: 'نصب و راه‌اندازی سیستم ERP',
          contract_type: 'خدماتی',
          contract_status: 'اجرا شده',
          contract_start_date: '1401/06/15',
          contract_end_date: '1402/06/14',
          contract_amount: '25000000',
          purchased_product: 'ERP',
          warranty_start_date: '1403/01/01',
          warranty_end_date: '1404/01/01',
          has_final_settlement: true,
          needs_renewal: false,
          needs_permit: false,
          is_sent_via_post: false
        }
        // قراردادهای بیشتر...
      ];
      
      setContracts(mockContracts);
      setFilteredContracts(mockContracts);
    } catch (error) {
      toast.error('خطا در دریافت لیست قراردادها');
    } finally {
      setLoading(false);
    }
  };

  // تابع فیلتر کردن
  const handleFilter = (filters) => {
    setCurrentFilters(filters);
    
    if (Object.keys(filters).length === 0) {
      setFilteredContracts(contracts);
      return;
    }

    let filtered = [...contracts];

    // اعمال فیلترهای مختلف
    if (filters.search_text) {
      const searchTerm = filters.search_text.toLowerCase();
      filtered = filtered.filter(contract =>
        contract.company_name?.toLowerCase().includes(searchTerm) ||
        contract.contract_number?.toLowerCase().includes(searchTerm) ||
        contract.contract_subject?.toLowerCase().includes(searchTerm) ||
        contract.contract_type?.toLowerCase().includes(searchTerm)
      );
    }

    if (filters.company_id) {
      filtered = filtered.filter(contract => 
        contract.company_name === filters.company_id
      );
    }

    if (filters.contract_type) {
      filtered = filtered.filter(contract => 
        contract.contract_type === filters.contract_type
      );
    }

    if (filters.status) {
      filtered = filtered.filter(contract => 
        contract.contract_status === filters.status
      );
    }

    if (filters.purchased_product) {
      filtered = filtered.filter(contract => 
        contract.purchased_product === filters.purchased_product
      );
    }

    if (filters.warranty_type) {
      filtered = filtered.filter(contract => 
        contract.warranty_type === filters.warranty_type
      );
    }

    // فیلتر مبلغ
    if (filters.min_amount) {
      filtered = filtered.filter(contract => 
        parseInt(contract.contract_amount) >= parseInt(filters.min_amount)
      );
    }

    if (filters.max_amount) {
      filtered = filtered.filter(contract => 
        parseInt(contract.contract_amount) <= parseInt(filters.max_amount)
      );
    }

    // فیلتر تاریخ شروع
    if (filters.start_date_from) {
      filtered = filtered.filter(contract => 
        contract.contract_start_date >= filters.start_date_from
      );
    }

    if (filters.start_date_to) {
      filtered = filtered.filter(contract => 
        contract.contract_start_date <= filters.start_date_to
      );
    }

    // فیلتر تاریخ پایان
    if (filters.end_date_from) {
      filtered = filtered.filter(contract => 
        contract.contract_end_date >= filters.end_date_from
      );
    }

    if (filters.end_date_to) {
      filtered = filtered.filter(contract => 
        contract.contract_end_date <= filters.end_date_to
      );
    }

    // فیلترهای Boolean
    if (filters.has_final_settlement !== '') {
      filtered = filtered.filter(contract => 
        contract.has_final_settlement === (filters.has_final_settlement === 'true')
      );
    }

    if (filters.needs_renewal !== '') {
      filtered = filtered.filter(contract => 
        contract.needs_renewal === (filters.needs_renewal === 'true')
      );
    }

    if (filters.needs_permit !== '') {
      filtered = filtered.filter(contract => 
        contract.needs_permit === (filters.needs_permit === 'true')
      );
    }

    if (filters.is_sent_via_post !== '') {
      filtered = filtered.filter(contract => 
        contract.is_sent_via_post === (filters.is_sent_via_post === 'true')
      );
    }

    setFilteredContracts(filtered);
  };

  // فرمت اعداد
  const formatNumber = (num) => {
    if (!num) return '0';
    return new Intl.NumberFormat('fa-IR').format(num);
  };

  // نمایش وضعیت با رنگ
  const getStatusColor = (status) => {
    switch (status) {
      case 'پیش نویس':
        return 'bg-gray-100 text-gray-800';
      case 'ارسال شده':
        return 'bg-blue-100 text-blue-800';
      case 'در حال بررسی':
        return 'bg-yellow-100 text-yellow-800';
      case 'تایید شده':
        return 'bg-green-100 text-green-800';
      case 'اجرا شده':
        return 'bg-purple-100 text-purple-800';
      case 'پایان یافته':
        return 'bg-red-100 text-red-800';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  if (loading) {
    return (
      <div className="p-6 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <div className="inline-block animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
          <p className="mt-4 text-gray-600">در حال بارگذاری قراردادها...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">لیست قراردادها</h1>
          <p className="text-gray-600">
            تعداد قراردادها: {filteredContracts.length} مورد
            {Object.keys(currentFilters).length > 0 && ' (فیلتر شده)'}
          </p>
        </div>
        <Link
          to="/contracts/new"
          className="btn-primary flex items-center gap-2"
        >
          <span>➕</span>
          قرارداد جدید
        </Link>
      </div>

      {/* فیلتر پیشرفته */}
      <AdvancedFilter 
        onFilter={handleFilter} 
        initialFilters={currentFilters}
      />

      {/* لیست قراردادها */}
      <div className="card">
        {filteredContracts.length === 0 ? (
          <div className="text-center py-12">
            <div className="text-gray-400 text-6xl mb-4">📄</div>
            <p className="text-gray-600">هیچ قراردادی یافت نشد</p>
            {Object.keys(currentFilters).length > 0 && (
              <p className="text-gray-500 text-sm mt-2">
                با فیلترهای فعلی هیچ قراردادی مطابقت ندارد
              </p>
            )}
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-200">
              <thead>
                <tr>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    شرکت
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    شماره قرارداد
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    موضوع
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    نوع
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    وضعیت
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تاریخ شروع
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    تاریخ پایان
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    مبلغ
                  </th>
                  <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase tracking-wider">
                    عملیات
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {filteredContracts.map((contract) => (
                  <tr key={contract.id} className="hover:bg-gray-50">
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm font-medium text-gray-900">
                        {contract.company_name}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900 font-mono">
                        {contract.contract_number}
                      </div>
                    </td>
                    <td className="px-6 py-4">
                      <div className="text-sm text-gray-900 max-w-xs truncate">
                        {contract.contract_subject}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <div className="text-sm text-gray-900">
                        {contract.contract_type}
                      </div>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap">
                      <span className={`px-3 py-1 rounded-full text-xs font-medium ${getStatusColor(contract.contract_status)}`}>
                        {contract.contract_status}
                      </span>
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {contract.contract_start_date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {contract.contract_end_date}
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                      {formatNumber(contract.contract_amount)} ریال
                    </td>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium">
                      <div className="flex items-center space-x-3 space-x-reverse">
                        <Link
                          to={`/contracts/${contract.id}`}
                          className="text-blue-600 hover:text-blue-900"
                        >
                          مشاهده
                        </Link>
                        <Link
                          to={`/contracts/${contract.id}/edit`}
                          className="text-green-600 hover:text-green-900"
                        >
                          ویرایش
                        </Link>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
};

export default ContractsList;