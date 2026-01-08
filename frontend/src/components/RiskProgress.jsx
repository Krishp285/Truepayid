import React from 'react';
import { getTrustColor } from '../styles/colors';

function RiskProgress({ score, label = 'Trust Score' }) {
  const color = getTrustColor(score);

  return (
    <div style={{ width: '100%' }}>
      {label && (
        <div style={{
          fontSize: '12px',
          fontWeight: '600',
          marginBottom: '8px',
          color: '#6b7280',
          textTransform: 'uppercase'
        }}>
          {label}
        </div>
      )}
      <div style={{
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <div style={{
          flex: 1,
          height: '24px',
          backgroundColor: '#e5e7eb',
          borderRadius: '12px',
          overflow: 'hidden',
          position: 'relative'
        }}>
          <div style={{
            height: '100%',
            width: `${score}%`,
            backgroundColor: color,
            transition: 'width 0.5s ease, background-color 0.3s ease',
            borderRadius: '12px'
          }} />
        </div>
        <div style={{
          fontSize: '20px',
          fontWeight: 'bold',
          color: color,
          minWidth: '50px',
          textAlign: 'right'
        }}>
          {score}
        </div>
      </div>
    </div>
  );
}

export default RiskProgress;
