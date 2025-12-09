import React from 'react';
import './Button.css';

const Button = ({
  children,
  variant = 'primary',
  size = 'medium',
  fullWidth = false,
  disabled = false,
  loading = false,
  startIcon,
  endIcon,
  onClick,
  className = '',
  type = 'button',
  ...props
}) => {
  const variantClasses = {
    primary: 'btn-primary',
    secondary: 'btn-secondary',
    danger: 'btn-danger',
    success: 'btn-success',
    warning: 'btn-warning',
    info: 'btn-info',
    ghost: 'btn-ghost',
    outline: 'btn-outline',
  };

  const sizeClasses = {
    small: 'btn-sm',
    medium: 'btn-md',
    large: 'btn-lg',
  };

  const buttonClass = `
    btn 
    ${variantClasses[variant] || variantClasses.primary}
    ${sizeClasses[size] || sizeClasses.medium}
    ${fullWidth ? 'btn-full' : ''}
    ${disabled || loading ? 'btn-disabled' : ''}
    ${className}
  `.trim();

  return (
    <button
      type={type}
      className={buttonClass}
      onClick={onClick}
      disabled={disabled || loading}
      {...props}
    >
      {loading && (
        <span className="btn-loader">
          <span className="spinner"></span>
        </span>
      )}
      
      {!loading && startIcon && (
        <span className="btn-icon start">{startIcon}</span>
      )}
      
      <span className="btn-content">{children}</span>
      
      {!loading && endIcon && (
        <span className="btn-icon end">{endIcon}</span>
      )}
    </button>
  );
};

// کامپوننت‌های خاص
export const IconButton = ({ icon, ...props }) => (
  <Button {...props}>
    <span className="icon-btn-icon">{icon}</span>
  </Button>
);

export const FabButton = ({ icon, ...props }) => (
  <Button 
    variant="primary" 
    size="large" 
    className="btn-fab"
    {...props}
  >
    <span className="fab-icon">{icon}</span>
  </Button>
);

export default Button;