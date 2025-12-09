// src/components/DateRangePicker.jsx
import React, { useState } from 'react';

const DateRangePicker = ({ onDateChange, placeholderFrom = "از تاریخ", placeholderTo = "تا تاریخ" }) => {
  const [fromDate, setFromDate] = useState('');
  const [toDate, setToDate] = useState('');

  const handleFromDateChange = (e) => {
    const newFromDate = e.target.value;
    setFromDate(newFromDate);
    onDateChange({ from: newFromDate, to: toDate });
  };

  const handleToDateChange = (e) => {
    const newToDate = e.target.value;
    setToDate(newToDate);
    onDateChange({ from: fromDate, to: newToDate });
  };

  const handleReset = () => {
    setFromDate('');
    setToDate('');
    onDateChange({ from: '', to: '' });
  };

  const hasDates = fromDate || toDate;

  return (
    <div className="flex items-center space-x-2 space-x-reverse">
      <div className="flex items-center bg-white border border-gray-300 rounded-lg px-3 py-2">
        <span className="text-gray-500 ml-2">📅</span>
        <input
          type="text"
          value={fromDate}
          onChange={handleFromDateChange}
          className="w-28 px-2 py-1 text-sm border-none outline-none bg-transparent"
          placeholder={placeholderFrom}
          dir="ltr"
        />
        <span className="text-gray-400 mx-1">–</span>
        <input
          type="text"
          value={toDate}
          onChange={handleToDateChange}
          className="w-28 px-2 py-1 text-sm border-none outline-none bg-transparent"
          placeholder={placeholderTo}
          dir="ltr"
        />
        {hasDates && (
          <button
            type="button"
            onClick={handleReset}
            className="mr-2 text-gray-400 hover:text-red-500"
            title="پاک کردن تاریخ‌ها"
          >
            ✕
          </button>
        )}
      </div>
    </div>
  );
};

export default DateRangePicker;