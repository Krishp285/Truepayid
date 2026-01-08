import React from 'react';
import { useTheme } from '../context/ThemeContext';

function ElderlyModeToggle() {
  const { elderlyMode, toggleElderlyMode } = useTheme();

  return (
    <button
      onClick={toggleElderlyMode}
      style={{
        padding: '10px 16px',
        backgroundColor: elderlyMode ? '#dcfce7' : '#f3f4f6',
        border: `2px solid ${elderlyMode ? '#22c55e' : '#e5e7eb'}`,
        borderRadius: '8px',
        cursor: 'pointer',
        display: 'flex',
        alignItems: 'center',
        gap: '8px',
        fontSize: '14px',
        fontWeight: '600',
        color: elderlyMode ? '#166534' : '#374151',
        transition: 'all 0.2s'
      }}
      title="Toggle larger text for better readability"
    >
      <span style={{ fontSize: '20px' }}>👓</span>
      {elderlyMode ? 'Standard Text' : 'Large Text'}
    </button>
  );
}

export default ElderlyModeToggle;
