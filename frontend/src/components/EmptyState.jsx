import React from 'react';

function EmptyState({ icon = '📭', title, message, action, onAction }) {
  return (
    <div style={{
      textAlign: 'center',
      padding: '60px 20px',
      color: '#6b7280'
    }}>
      <div style={{
        fontSize: '80px',
        marginBottom: '20px',
        opacity: 0.6
      }}>
        {icon}
      </div>
      <h3 style={{
        fontSize: '20px',
        fontWeight: '700',
        color: '#374151',
        marginBottom: '12px'
      }}>
        {title}
      </h3>
      {message && (
        <p style={{
          fontSize: '14px',
          color: '#6b7280',
          marginBottom: '24px',
          maxWidth: '400px',
          margin: '0 auto 24px'
        }}>
          {message}
        </p>
      )}
      {action && onAction && (
        <button
          onClick={onAction}
          style={{
            padding: '12px 24px',
            backgroundColor: '#4f46e5',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            fontSize: '14px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'background-color 0.2s'
          }}
          onMouseOver={(e) => e.target.style.backgroundColor = '#4338ca'}
          onMouseOut={(e) => e.target.style.backgroundColor = '#4f46e5'}
        >
          {action}
        </button>
      )}
    </div>
  );
}

export default EmptyState;
