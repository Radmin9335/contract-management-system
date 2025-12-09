// src/pages/ContractDetail.jsx
import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../components/layout/Layout';
import Card from '../components/common/Card';
import Button from '../components/common/Button';
import useContractStore from '../store/useContractStore';
import './ContractDetail.css';

const ContractDetail = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { contracts, loading, error, fetchContracts } = useContractStore();
  const [contract, setContract] = useState(null);

  useEffect(() => {
    if (contracts.length === 0) {
      fetchContracts();
    }
  }, []);

  useEffect(() => {
    if (contracts.length > 0 && id) {
      const foundContract = contracts.find(c => c.id == id);
      if (foundContract) {
        setContract(foundContract);
      } else {
        // اگر قرارداد پیدا نشد، از API جداگانه بگیریم یا از mock data استفاده کنیم
        setContract(getMockContract(id));
      }
    } else if (id) {
      // داده تستی برای نمایش
      setContract(getMockContract(id));
    }
  }, [contracts, id]);

  const getMockContract = (contractId) => {
    return {
      id: parseInt(contractId) || 1,
      contract_number: `CNT-1403-${(parseInt(contractId) || 1).toString().padStart(3, '0')}`,
      title: 'قرارداد پشتیبانی نرم‌افزار',
      company: 'شرکت نوآوران فناوری',
      company_code: 'CMP-001',
      description: 'پشتیبانی و نگهداری سامانه مدیریت قراردادها به مدت یک سال',
      type: 'خدماتی',
      status: 'فعال',
      
      // تاریخ‌ها
      start_date: '1403/01/15',
      end_date: '1403/12/29',
      announcement_date: '1403/01/20',
      warranty_start: '1403/01/15',
      warranty_end: '1403/12/29',
      renewal_start: '1404/01/01',
      renewal_end: '1404/12/29',
      
      // مالی
      total_amount: 2500000000,
      discount_amount: 500000000,
      final_amount: 2000000000,
      initial_price: 3000000000,
      
      // افراد
      financial_officer: 'علی رضایی',
      financial_officer_phone: '0912-1112233',
      contract_officer: 'مریم محمدی',
      contract_officer_phone: '0912-2223344',
      technical_officer: 'سینا کریمی',
      technical_officer_phone: '0912-3334455',
      
      // وضعیت
      supervisor_unit: 'واحد فناوری اطلاعات',
      sale_status: 'تکمیل شده',
      
      // فرآیند فروش
      letter_send_datetime: '1403/01/10 10:30',
      purchase_confirm_datetime: '1403/01/12 14:45',
      purchase_send_datetime: '1403/01/13 09:15',
      contract_announce_datetime: '1403/01/15 11:00',
      
      // متادیتا
      created_at: '1403/01/10 09:00:00',
      updated_at: '1403/01/15 11:00:00',
      notes: 'این قرارداد برای پشتیبانی سالیانه سیستم می‌باشد.'
    };
  };

  const formatCurrency = (amount) => {
    if (!amount) return '۰ ریال';
    return new Intl.NumberFormat('fa-IR').format(amount) + ' ریال';
  };

  if (loading) {
    return (
      <Layout>
        <div className="p-6 flex items-center justify-center min-h-[400px]">
          <div className="text-center">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600 mx-auto"></div>
            <p className="mt-4 text-gray-600">در حال بارگذاری جزئیات قرارداد...</p>
          </div>
        </div>
      </Layout>
    );
  }

  if (error) {
    return (
      <Layout>
        <div className="p-6 text-center">
          <h2 className="text-xl text-red-600">خطا در بارگذاری</h2>
          <p className="text-gray-600 mt-2">{error}</p>
          <Button 
            onClick={() => fetchContracts()}
            className="mt-4"
            variant="primary"
          >
            تلاش مجدد
          </Button>
        </div>
      </Layout>
    );
  }

  if (!contract) {
    return (
      <Layout>
        <div className="p-6 text-center">
          <h2 className="text-xl text-gray-700">قرارداد یافت نشد</h2>
          <Button 
            onClick={() => navigate('/contracts')}
            className="mt-4"
            variant="primary"
          >
            بازگشت به لیست قراردادها
          </Button>
        </div>
      </Layout>
    );
  }

  return (
    <Layout>
      <div className="p-6">
        {/* هدر */}
        <div className="flex justify-between items-start mb-8">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">
              {contract.contract_number} - {contract.title}
            </h1>
            <p className="text-gray-600">جزئیات کامل قرارداد</p>
          </div>
          <div className="flex items-center space-x-3 space-x-reverse">
            <Button 
              onClick={() => navigate(`/contracts/${id}/edit`)}
              variant="primary"
            >
              ✏️ ویرایش قرارداد
            </Button>
            <Button 
              onClick={() => navigate('/contracts')}
              variant="outline"
            >
              ← بازگشت
            </Button>
          </div>
        </div>

        {/* کارت اطلاعات اصلی */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* کارت وضعیت */}
          <Card>
            <Card.Header title="وضعیت قرارداد" />
            <Card.Body>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">شماره:</span>
                  <span className="font-medium">{contract.contract_number}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">وضعیت:</span>
                  <span className={`px-3 py-1 rounded-full text-sm ${
                    contract.status === 'فعال' 
                      ? 'bg-green-100 text-green-800'
                      : contract.status === 'در انتظار'
                      ? 'bg-yellow-100 text-yellow-800'
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {contract.status}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">نوع:</span>
                  <span className="font-medium">{contract.type}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">شرکت:</span>
                  <span className="font-medium">{contract.company}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">کد شرکت:</span>
                  <span className="font-medium">{contract.company_code}</span>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* کارت مالی */}
          <Card>
            <Card.Header title="اطلاعات مالی" />
            <Card.Body>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">مبلغ کل:</span>
                  <span className="font-medium">{formatCurrency(contract.total_amount)}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">تخفیف:</span>
                  <span className="font-medium text-red-600">-{formatCurrency(contract.discount_amount)}</span>
                </div>
                <div className="flex justify-between border-t pt-3">
                  <span className="text-gray-600 font-semibold">مبلغ نهایی:</span>
                  <span className="font-bold text-lg text-green-600">
                    {formatCurrency(contract.final_amount)}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">قیمت اولیه:</span>
                  <span className="font-medium">{formatCurrency(contract.initial_price)}</span>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* کارت تاریخ‌ها */}
          <Card>
            <Card.Header title="تاریخ‌های مهم" />
            <Card.Body>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">شروع:</span>
                  <span className="font-medium">{contract.start_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">پایان:</span>
                  <span className="font-medium">{contract.end_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ابلاغ:</span>
                  <span className="font-medium">{contract.announcement_date}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">شروع گارانتی:</span>
                  <span className="font-medium">{contract.warranty_start}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">پایان گارانتی:</span>
                  <span className="font-medium">{contract.warranty_end}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* اطلاعات تکمیلی */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* افراد مرتبط */}
          <Card>
            <Card.Header title="افراد مرتبط" />
            <Card.Body>
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-gray-500 mb-1">مسئول مالی</p>
                  <p className="font-medium">{contract.financial_officer}</p>
                  <p className="text-sm text-gray-600">{contract.financial_officer_phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">مسئول قرارداد</p>
                  <p className="font-medium">{contract.contract_officer}</p>
                  <p className="text-sm text-gray-600">{contract.contract_officer_phone}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500 mb-1">مسئول IT</p>
                  <p className="font-medium">{contract.technical_officer}</p>
                  <p className="text-sm text-gray-600">{contract.technical_officer_phone}</p>
                </div>
              </div>
            </Card.Body>
          </Card>

          {/* فرآیند فروش */}
          <Card>
            <Card.Header title="فرآیند فروش" />
            <Card.Body>
              <div className="space-y-3">
                <div className="flex justify-between">
                  <span className="text-gray-600">وضعیت فروش:</span>
                  <span className="font-medium">{contract.sale_status}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">واحد ناظر:</span>
                  <span className="font-medium">{contract.supervisor_unit}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ارسال نامه:</span>
                  <span className="font-medium">{contract.letter_send_datetime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">تایید خرید:</span>
                  <span className="font-medium">{contract.purchase_confirm_datetime}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-gray-600">ابلاغ قرارداد:</span>
                  <span className="font-medium">{contract.contract_announce_datetime}</span>
                </div>
              </div>
            </Card.Body>
          </Card>
        </div>

        {/* توضیحات و یادداشت‌ها */}
        <Card className="mt-6">
          <Card.Header title="توضیحات و یادداشت‌ها" />
          <Card.Body>
            <div className="space-y-4">
              <div>
                <p className="text-sm text-gray-500 mb-2">توضیحات قرارداد</p>
                <p className="text-gray-700 whitespace-pre-line">{contract.description}</p>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-2">یادداشت‌های اضافی</p>
                <p className="text-gray-700 whitespace-pre-line">{contract.notes || 'یادداشتی ثبت نشده است.'}</p>
              </div>
            </div>
          </Card.Body>
        </Card>

        {/* دکمه‌های پایین */}
        <div className="flex items-center justify-between mt-8 pt-6 border-t">
          <div className="text-sm text-gray-500">
            ایجاد شده در: {contract.created_at} | 
            آخرین به‌روزرسانی: {contract.updated_at}
          </div>
          <div className="flex items-center space-x-3 space-x-reverse">
            <Button 
              onClick={() => window.print()}
              variant="outline"
            >
              🖨️ چاپ اطلاعات
            </Button>
            <Button 
              onClick={() => navigate('/contracts')}
              variant="primary"
            >
              بازگشت به لیست
            </Button>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default ContractDetail;