import React from 'react';
import './Card.css';

const CardFooter = ({ children, align = 'start', className = '' }) => {
  const alignClasses = {
    start: 'justify-start',
    center: 'justify-center',
    end: 'justify-end',
    between: 'justify-between',
  };

  return (
    <div className={`card-footer ${alignClasses[align] || 'justify-start'} ${className}`}>
      {children}
    </div>
  );
};

export default CardFooter;