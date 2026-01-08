import React from 'react';
import { useRisk } from '../hooks/useRisk';
import { getRiskColor } from '../styles/colors';

function RiskBadge({ level, score, size = 'md' }) {
  const { riskText } = useRisk(level, score);
  const color = getRiskColor(level);

  const sizeStyles = {
    sm: { padding: '4px 12px', fontSize: '12px' },
    md: { padding: '6px 16px', fontSize: '14px' },
    lg: { padding: '8px 20px', fontSize: '16px' }
  };

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '6px',
      backgroundColor: color,
      color: 'white',
      borderRadius: '20px',
      fontWeight: '600',
      ...sizeStyles[size]
    }}>
      {level?.toUpperCase() || 'N/A'}
      {score !== undefined && ` (${score})`}
    </span>
  );
}

export default RiskBadge;
