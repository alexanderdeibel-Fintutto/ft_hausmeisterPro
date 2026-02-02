import React from 'react';

export default function ResponsiveContainer({ 
  children, 
  maxWidth = 'max-w-7xl',
  padding = 'p-4 md:p-6 lg:p-8',
  className = ''
}) {
  return (
    <div className={`w-full ${padding}`}>
      <div className={`mx-auto ${maxWidth} ${className}`}>
        {children}
      </div>
    </div>
  );
}