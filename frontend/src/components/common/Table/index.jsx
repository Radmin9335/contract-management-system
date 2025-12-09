// src/components/common/Table/index.jsx
import React from 'react';
import './Table.css';

const Table = ({ 
  columns, 
  data = [], 
  loading = false, 
  hoverable = false, 
  striped = false,
  onRowClick,
  className = ''
}) => {
  
  const getRowClass = (index) => {
    let classes = '';
    if (hoverable) classes += ' hoverable';
    if (striped && index % 2 === 0) classes += ' striped';
    return classes.trim();
  };

  if (loading) {
    return (
      <div className="table-loading">
        <div className="spinner"></div>
        <p>در حال بارگذاری...</p>
      </div>
    );
  }

  if (!Array.isArray(data) || data.length === 0) {
    return null; // Empty state جداگانه نمایش داده می‌شود
  }

  return (
    <div className={`table-container ${className}`}>
      <table className="table">
        <thead>
          <tr>
            {columns.map((col, index) => (
              <th key={index} className="table-header">
                {col.title}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {data.map((row, rowIndex) => (
            <tr 
              key={rowIndex} 
              className={getRowClass(rowIndex)}
              onClick={() => onRowClick && onRowClick(row)}
              style={{ cursor: onRowClick ? 'pointer' : 'default' }}
            >
              {columns.map((col, colIndex) => (
                <td key={colIndex} className="table-cell">
                  {col.render ? col.render(row[col.key], row) : row[col.key]}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default Table;