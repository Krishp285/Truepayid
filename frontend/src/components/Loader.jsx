import React from 'react';

function Loader({ size = 'md', text = 'Loading...' }) {
  const sizes = {
    sm: '24px',
    md: '48px',
    lg: '72px'
  };

  return (
    <div style={{
      display: 'flex',
      flexDirection: 'column',
      alignItems: 'center',
      justifyContent: 'center',
      gap: '16px',
      padding: '40px',
      textAlign: 'center'
    }}>
      <div
        className="spin"
        style={{
          width: sizes[size],
          height: sizes[size],
          border: '4px solid #e5e7eb',
          borderTopColor: '#4f46e5',
          borderRadius: '50%'
        }}
      />
      {text && (
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          fontWeight: '500'
        }}>
          {text}
        </p>
      )}
    </div>
  );
}

export default Loader;
