// src/utils/persianDateConfig.js
import moment from 'moment-jalaali';
import jMoment from 'moment-jalaali';

// بارگذاری تنظیمات فارسی
moment.loadPersian({ 
  dialect: 'persian-modern', 
  usePersianDigits: false // این را false بگذارید تا اعداد انگلیسی باشند
});

// تبدیل تاریخ میلادی به شمسی (با فرمت 1403/01/01)
export const toJalali = (date) => {
  if (!date) return '';
  try {
    const m = jMoment(date);
    if (!m.isValid()) return '';
    return m.format('jYYYY/jMM/jDD');
  } catch (error) {
    console.error('خطا در تبدیل تاریخ به شمسی:', error);
    return '';
  }
};

// تبدیل تاریخ شمسی به میلادی
export const fromJalali = (jalaliDate) => {
  if (!jalaliDate) return null;
  try {
    // اگر تاریخ شمسی به فرمت درست است
    if (jalaliDate.includes('/')) {
      const parts = jalaliDate.split('/');
      if (parts.length === 3) {
        const m = jMoment(jalaliDate, 'jYYYY/jMM/jDD');
        if (m.isValid()) {
          return m.toDate();
        }
      }
    }
    return null;
  } catch (error) {
    console.error('خطا در تبدیل تاریخ شمسی به میلادی:', error);
    return null;
  }
};

// برای نمایش تاریخ فارسی
export const formatJalali = (date, format = 'jYYYY/jMM/jDD') => {
  if (!date) return '';
  try {
    const m = jMoment(date);
    if (!m.isValid()) return '';
    return m.format(format);
  } catch (error) {
    console.error('خطا در فرمت تاریخ:', error);
    return '';
  }
};

// برای backward compatibility
export const persianDateConfig = {
  locale: 'fa'
};