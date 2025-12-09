// components/AsyncSelect.jsx
import React, { useState, useEffect, useRef } from 'react';
import Select, { components } from 'react-select';
import { FaSearch, FaPlus } from 'react-icons/fa';

const AsyncSelect = ({ 
  name, 
  value, 
  onChange, 
  loadOptions, 
  placeholder = 'انتخاب یا تایپ کنید...',
  className = '',
  isDisabled = false,
  isMulti = false,
  cacheOptions = true,
  defaultOptions = true,
  loadingMessage = 'در حال بارگذاری...',
  noOptionsMessage = 'گزینه‌ای یافت نشد',
  onCreateOption,
  allowCreate = true,
  menuPortalTarget,
  ...props
}) => {
  const [options, setOptions] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [inputValue, setInputValue] = useState('');
  const [cache, setCache] = useState({});
  const mountedRef = useRef(true);

  // بارگذاری گزینه‌ها
  const loadOptionsData = async (inputValue) => {
    const cacheKey = inputValue || '__all__';
    
    // بررسی کش
    if (cacheOptions && cache[cacheKey]) {
      return cache[cacheKey];
    }

    setIsLoading(true);
    try {
      let data = await loadOptions(inputValue);
      
      // اطمینان از ساختار صحیح
      if (data && Array.isArray(data)) {
        data = data.map(item => {
          if (typeof item === 'string') {
            return { value: item, label: item };
          } else if (item.value !== undefined && item.label !== undefined) {
            return item;
          }
          return { value: item.id || item.name || item, label: item.name || item.toString() };
        });
      } else {
        data = [];
      }

      // ذخیره در کش
      if (cacheOptions) {
        setCache(prev => ({ ...prev, [cacheKey]: data }));
      }

      return data;
    } catch (error) {
      console.error(`خطا در بارگذاری گزینه‌های ${name}:`, error);
      return [];
    } finally {
      if (mountedRef.current) {
        setIsLoading(false);
      }
    }
  };

  // بارگذاری اولیه
  useEffect(() => {
    mountedRef.current = true;
    
    if (defaultOptions) {
      loadOptionsData('').then(data => {
        if (mountedRef.current) {
          setOptions(data);
        }
      });
    }

    return () => {
      mountedRef.current = false;
    };
  }, []);

  // کنترل تغییر ورودی جستجو
  const handleInputChange = (newValue, actionMeta) => {
    if (actionMeta.action === 'input-change') {
      setInputValue(newValue);
      
      // بارگذاری گزینه‌های جدید بر اساس ورودی
      if (newValue.trim().length > 1) {
        loadOptionsData(newValue).then(data => {
          if (mountedRef.current) {
            setOptions(data);
          }
        });
      }
    }
  };

  // کنترل تغییر مقدار انتخاب شده
  const handleChange = (selectedOption) => {
    if (onChange) {
      const event = {
        target: {
          name,
          value: isMulti 
            ? (selectedOption || []).map(opt => opt.value)
            : selectedOption ? selectedOption.value : ''
        }
      };
      onChange(event);
    }
  };

  // ساخت گزینه جدید
  const handleCreateOption = () => {
    if (inputValue.trim() && allowCreate) {
      const newOption = {
        value: inputValue.trim(),
        label: inputValue.trim(),
        __isNew__: true
      };
      
      if (onCreateOption) {
        onCreateOption(inputValue.trim());
      }
      
      // افزودن به لیست گزینه‌ها
      setOptions(prev => [newOption, ...prev]);
      
      // انتخاب گزینه جدید
      handleChange(isMulti ? [newOption] : newOption);
      
      // پاک کردن ورودی
      setInputValue('');
    }
  };

  // کامپوننت سفارشی برای نمایش
  const CustomMenu = (props) => {
    return (
      <components.Menu {...props}>
        <div>
          {/* دکمه ایجاد گزینه جدید */}
          {inputValue.trim() && allowCreate && !options.some(opt => opt.label === inputValue.trim()) && (
            <div 
              className="px-3 py-2 border-b border-gray-200 bg-blue-50 cursor-pointer hover:bg-blue-100 flex items-center gap-2"
              onClick={handleCreateOption}
            >
              <FaPlus className="text-blue-600" />
              <span className="text-blue-700 font-medium">
                ایجاد "{inputValue.trim()}"
              </span>
            </div>
          )}
          
          {/* لیست گزینه‌ها */}
          {props.children}
          
          {/* پیام در صورت نبود گزینه */}
          {!isLoading && options.length === 0 && inputValue.trim().length > 0 && (
            <div className="px-3 py-2 text-gray-500 text-sm text-center">
              {noOptionsMessage}
              {allowCreate && (
                <button 
                  type="button"
                  onClick={handleCreateOption}
                  className="mr-2 text-blue-600 hover:text-blue-800 font-medium"
                >
                  کلیک کنید برای ایجاد
                </button>
              )}
            </div>
          )}
        </div>
      </components.Menu>
    );
  };

  // کامپوننت سفارشی برای کنترل
  const CustomControl = ({ children, ...props }) => (
    <components.Control {...props}>
      <div className="flex items-center mr-2 text-gray-500">
        <FaSearch />
      </div>
      {children}
    </components.Control>
  );

  // استایل‌های سفارشی
  const customStyles = {
    control: (base, state) => ({
      ...base,
      border: state.isFocused ? '2px solid #3b82f6' : '1px solid #d1d5db',
      borderRadius: '0.375rem',
      padding: '0.25rem 0.5rem',
      backgroundColor: isDisabled ? '#f9fafb' : '#ffffff',
      minHeight: '42px',
      '&:hover': {
        borderColor: state.isFocused ? '#3b82f6' : '#9ca3af'
      },
      boxShadow: state.isFocused ? '0 0 0 3px rgba(59, 130, 246, 0.1)' : 'none',
      transition: 'all 0.2s'
    }),
    menu: (base) => ({
      ...base,
      zIndex: 9999,
      textAlign: 'right',
      borderRadius: '0.375rem',
      boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)'
    }),
    menuList: (base) => ({
      ...base,
      padding: 0,
      maxHeight: '300px'
    }),
    option: (base, state) => ({
      ...base,
      backgroundColor: state.isSelected 
        ? '#3b82f6' 
        : state.isFocused 
          ? '#f3f4f6' 
          : '#ffffff',
      color: state.isSelected ? '#ffffff' : '#374151',
      padding: '10px 16px',
      cursor: 'pointer',
      '&:hover': {
        backgroundColor: state.isSelected ? '#2563eb' : '#f3f4f6'
      },
      borderBottom: '1px solid #f3f4f6',
      fontSize: '14px'
    }),
    singleValue: (base) => ({
      ...base,
      color: '#374151',
      fontSize: '14px',
      fontWeight: '500'
    }),
    placeholder: (base) => ({
      ...base,
      color: '#9ca3af',
      fontSize: '14px',
      textAlign: 'right'
    }),
    indicatorSeparator: () => ({
      display: 'none'
    }),
    dropdownIndicator: (base) => ({
      ...base,
      color: '#6b7280',
      '&:hover': {
        color: '#374151'
      }
    }),
    clearIndicator: (base) => ({
      ...base,
      color: '#6b7280',
      '&:hover': {
        color: '#dc2626'
      }
    }),
    multiValue: (base) => ({
      ...base,
      backgroundColor: '#e0f2fe',
      borderRadius: '0.25rem'
    }),
    multiValueLabel: (base) => ({
      ...base,
      color: '#0369a1',
      fontWeight: '500'
    }),
    multiValueRemove: (base) => ({
      ...base,
      color: '#0369a1',
      '&:hover': {
        backgroundColor: '#bae6fd',
        color: '#dc2626'
      }
    })
  };

  // پیدا کردن گزینه(های) انتخاب شده
  const getSelectedOptions = () => {
    if (isMulti) {
      const values = Array.isArray(value) ? value : [];
      return options.filter(opt => values.includes(opt.value));
    } else {
      return options.find(opt => opt.value === value) || null;
    }
  };

  // کنترل رویداد key down برای ایجاد گزینه جدید با Enter
  const onKeyDown = (e) => {
    if (e.key === 'Enter' && inputValue.trim() && allowCreate) {
      if (!options.some(opt => opt.label === inputValue.trim())) {
        e.preventDefault();
        handleCreateOption();
      }
    }
  };

  return (
    <div className={`async-select ${className}`}>
      <Select
        name={name}
        value={getSelectedOptions()}
        onChange={handleChange}
        onInputChange={handleInputChange}
        onKeyDown={onKeyDown}
        options={options}
        inputValue={inputValue}
        isClearable
        isSearchable
        isLoading={isLoading}
        isDisabled={isDisabled}
        isMulti={isMulti}
        loadingMessage={() => (
          <div className="py-2 text-center text-gray-500">
            <div className="inline-block animate-spin rounded-full h-4 w-4 border-t-2 border-b-2 border-blue-500 mr-2"></div>
            {loadingMessage}
          </div>
        )}
        noOptionsMessage={() => (
          <div className="py-3 text-center text-gray-500">
            {noOptionsMessage}
          </div>
        )}
        placeholder={placeholder}
        styles={customStyles}
        classNamePrefix="react-select"
        menuPortalTarget={menuPortalTarget}
        components={{
          Control: CustomControl,
          Menu: CustomMenu,
          ...props.components
        }}
        // propsهای اضافی
        {...props}
      />
      
      {/* راهنما */}
      {allowCreate && !isDisabled && (
        <div className="text-xs text-gray-500 mt-1 mr-1">
          می‌توانید تایپ کنید یا از لیست انتخاب کنید. برای ایجاد گزینه جدید Enter بزنید.
        </div>
      )}
    </div>
  );
};

// propsهای پیش‌فرض
AsyncSelect.defaultProps = {
  allowCreate: true,
  cacheOptions: true,
  defaultOptions: true,
  isMulti: false,
  isDisabled: false
};

export default AsyncSelect;