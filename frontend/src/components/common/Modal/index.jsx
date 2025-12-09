import React, { useEffect } from 'react';
import './Modal.css';

const Modal = ({
  isOpen,
  onClose,
  title,
  children,
  size = 'medium',
  showCloseButton = true,
  closeOnOverlayClick = true,
  showFooter = true,
  footerActions,
  className = '',
}) => {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClasses = {
    small: 'modal-sm',
    medium: 'modal-md',
    large: 'modal-lg',
    xlarge: 'modal-xl',
  };

  const modalClass = `
    modal-overlay
    ${className}
  `.trim();

  const contentClass = `
    modal-content
    ${sizeClasses[size] || sizeClasses.medium}
  `.trim();

  const handleOverlayClick = (e) => {
    if (closeOnOverlayClick && e.target === e.currentTarget) {
      onClose();
    }
  };

  return (
    <div className={modalClass} onClick={handleOverlayClick}>
      <div className={contentClass}>
        {/* هدر مودال */}
        <div className="modal-header">
          {title && <h3 className="modal-title">{title}</h3>}
          
          {showCloseButton && (
            <button
              className="modal-close"
              onClick={onClose}
              aria-label="بستن"
            >
              <span>×</span>
            </button>
          )}
        </div>

        {/* بدنه مودال */}
        <div className="modal-body">
          {children}
        </div>

        {/* فوتر مودال */}
        {showFooter && (
          <div className="modal-footer">
            {footerActions ? (
              footerActions
            ) : (
              <>
                <button
                  className="btn btn-ghost"
                  onClick={onClose}
                >
                  انصراف
                </button>
                <button
                  className="btn btn-primary"
                  onClick={onClose}
                >
                  تأیید
                </button>
              </>
            )}
          </div>
        )}
      </div>
    </div>
  );
};

// مودال مخصوص تأیید
export const ConfirmModal = ({
  isOpen,
  onClose,
  onConfirm,
  title = 'تأیید عملیات',
  message,
  confirmText = 'تأیید',
  cancelText = 'انصراف',
  type = 'warning',
}) => {
  const typeIcons = {
    warning: '⚠️',
    danger: '🔥',
    info: 'ℹ️',
    success: '✅',
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={title}
      size="small"
      showFooter={true}
      footerActions={
        <>
          <button className="btn btn-ghost" onClick={onClose}>
            {cancelText}
          </button>
          <button
            className={`btn btn-${type === 'danger' ? 'danger' : 'primary'}`}
            onClick={() => {
              onConfirm();
              onClose();
            }}
          >
            {confirmText}
          </button>
        </>
      }
    >
      <div className="confirm-modal-content">
        <div className="confirm-icon">
          {typeIcons[type] || typeIcons.warning}
        </div>
        <p className="confirm-message">{message}</p>
      </div>
    </Modal>
  );
};

export default Modal;
