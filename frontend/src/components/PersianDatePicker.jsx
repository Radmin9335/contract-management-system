// src/components/PersianDatePicker.jsx
import React, { useRef } from 'react';
import DatePicker from 'react-multi-date-picker';
import persian from 'react-date-object/calendars/persian';
import persian_fa from 'react-date-object/locales/persian_fa';

const PersianDatePicker = ({ 
  selected, 
  onChange, 
  placeholder = "انتخاب تاریخ"
}) => {
  const datePickerRef = useRef(null);

  const handleChange = (dateObject) => {
    if (dateObject) {
      const jalaliStr = `${dateObject.year}/${String(dateObject.month).padStart(2, '0')}/${String(dateObject.day).padStart(2, '0')}`;
      onChange(jalaliStr);
    } else {
      onChange('');
    }
  };

  const handleClear = (e) => {
    e.stopPropagation();
    e.preventDefault();
    onChange('');
    if (datePickerRef.current) {
      datePickerRef.current.closeCalendar();
    }
  };

  return (
    <div className="relative w-full">
      <DatePicker
        ref={datePickerRef}
        value={selected}
        onChange={handleChange}
        calendar={persian}
        locale={persian_fa}
        calendarPosition="bottom-right"
        inputClass="input-field w-full text-center cursor-pointer pl-10 pr-10"
        placeholder={placeholder}
        format="YYYY/MM/DD"
        hideOnScroll
      />
      
      {/* آیکون تقویم */}
      <div className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-500 pointer-events-none">
        📅
      </div>
      
      {/* آیکون پاک کردن - دایره قرمز با ضربدر سفید */}
      {selected && (
        <button
          type="button"
          onClick={handleClear}
          className="absolute right-3 top-1/2 transform -translate-y-1/2 flex items-center justify-center w-5 h-5 rounded-full bg-red-500 hover:bg-red-600 transition-colors"
          title="پاک کردن تاریخ"
        >
          <svg 
            xmlns="http://www.w3.org/2000/svg" 
            className="h-3 w-3 text-white" 
            viewBox="0 0 20 20" 
            fill="currentColor"
          >
            <path 
              fillRule="evenodd" 
              d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" 
              clipRule="evenodd"
            />
          </svg>
        </button>
      )}
    </div>
  );
};

export default PersianDatePicker;