import React, { useState } from 'react';
import './Input.css';

const Input = ({
  label,
  placeholder,
  value,
  onChange,
  type = 'text',
  size = 'medium',
  fullWidth = false,
  disabled = false,
  error = '',
  success = false,
  helperText = '',
  startIcon,
  endIcon,
  required = false,
  className = '',
  ...props
}) => {
  const [isFocused, setIsFocused] = useState(false);

  const sizeClasses = {
    small: 'input-sm',
    medium: 'input-md',
    large: 'input-lg',
  };

  const inputClass = `
    input-wrapper
    ${sizeClasses[size] || sizeClasses.medium}
    ${fullWidth ? 'input-full' : ''}
    ${disabled ? 'input-disabled' : ''}
    ${error ? 'input-error' : ''}
    ${success ? 'input-success' : ''}
    ${isFocused ? 'input-focused' : ''}
    ${className}
  `.trim();

  return (
    <div className={inputClass}>
      {label && (
        <label className="input-label">
          {label}
          {required && <span className="required-star"> *</span>}
        </label>
      )}
      
      <div className="input-container">
        {startIcon && (
          <span className="input-icon start">{startIcon}</span>
        )}
        
        <input
          type={type}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          disabled={disabled}
          required={required}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          className="input-field"
          {...props}
        />
        
        {endIcon && (
          <span className="input-icon end">{endIcon}</span>
        )}
      </div>
      
      {(error || helperText) && (
        <div className={`input-message ${error ? 'error' : 'helper'}`}>
          {error || helperText}
        </div>
      )}
    </div>
  );
};

// کامپوننت‌های خاص
export const Textarea = ({
  rows = 4,
  resize = 'vertical',
  ...props
}) => (
  <Input
    {...props}
    as="textarea"
    style={{ resize }}
    className={`textarea ${props.className || ''}`}
  />
);

export const Select = ({ options = [], placeholder, ...props }) => (
  <div className="select-wrapper">
    <select className="select-field" {...props}>
      {placeholder && (
        <option value="" disabled>
          {placeholder}
        </option>
      )}
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
    <span className="select-arrow">▼</span>
  </div>
);

export default Input;