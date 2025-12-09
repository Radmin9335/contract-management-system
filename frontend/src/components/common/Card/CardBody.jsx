import React from 'react';
import './Card.css';

const CardBody = ({ children, padding = true, className = '' }) => {
  return (
    <div className={`card-body ${padding ? 'card-body-padded' : ''} ${className}`}>
      {children}
    </div>
  );
};

export default CardBody;