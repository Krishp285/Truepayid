import React, { useState, useEffect } from 'react';

function TokenCountdown({ expiresAt, onExpire, onDeny, transactionId }) {
  const [timeLeft, setTimeLeft] = useState(0);

  useEffect(() => {
    const calculateTime = () => {
      const now = new Date();
      const expires = new Date(expiresAt);
      const diff = Math.max(0, Math.floor((expires - now) / 1000));
      setTimeLeft(diff);

      if (diff === 0 && onExpire) {
        onExpire();
      }
    };

    calculateTime();
    const interval = setInterval(calculateTime, 1000);
    return () => clearInterval(interval);
  }, [expiresAt, onExpire]);

  const minutes = Math.floor(timeLeft / 60);
  const seconds = timeLeft % 60;
  const isUrgent = timeLeft < 60;
  const percentage = (timeLeft / 300) * 100;

  return (
    <div style={{
      padding: '24px',
      backgroundColor: isUrgent ? '#fee2e2' : '#fef3c7',
      border: `2px solid ${isUrgent ? '#fecaca' : '#fbbf24'}`,
      borderRadius: '12px',
      animation: isUrgent ? 'pulse 1.5s ease-in-out infinite' : 'none'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'space-between',
        marginBottom: '16px'
      }}>
        <div style={{
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span style={{ fontSize: '24px' }}>⏱️</span>
          <h3 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isUrgent ? '#991b1b' : '#92400e'
          }}>
            {isUrgent ? '⚠️ URGENT' : 'Token Active'}
          </h3>
        </div>
        <div style={{
          fontSize: '32px',
          fontWeight: 'bold',
          color: isUrgent ? '#dc2626' : '#d97706',
          fontFamily: 'monospace'
        }}>
          {String(minutes).padStart(2, '0')}:{String(seconds).padStart(2, '0')}
        </div>
      </div>

      <div style={{
        height: '8px',
        backgroundColor: 'rgba(0,0,0,0.1)',
        borderRadius: '4px',
        overflow: 'hidden',
        marginBottom: '16px'
      }}>
        <div style={{
          height: '100%',
          width: `${percentage}%`,
          backgroundColor: isUrgent ? '#dc2626' : '#f59e0b',
          transition: 'width 1s linear'
        }} />
      </div>

      <p style={{
        fontSize: '14px',
        color: isUrgent ? '#991b1b' : '#78350f',
        marginBottom: '16px',
        fontWeight: '500'
      }}>
        {isUrgent 
          ? '🚨 Less than 1 minute remaining! Transaction will auto-complete if not denied.'
          : 'You have time to review and deny this transaction if it seems suspicious.'}
      </p>

      <button
        onClick={onDeny}
        disabled={timeLeft === 0}
        style={{
          width: '100%',
          padding: '14px',
          backgroundColor: timeLeft === 0 ? '#9ca3af' : '#dc2626',
          color: 'white',
          border: 'none',
          borderRadius: '8px',
          fontSize: '16px',
          fontWeight: '700',
          cursor: timeLeft === 0 ? 'not-allowed' : 'pointer',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '8px',
          transition: 'background-color 0.2s'
        }}
        onMouseOver={(e) => {
          if (timeLeft > 0) e.target.style.backgroundColor = '#b91c1c';
        }}
        onMouseOut={(e) => {
          if (timeLeft > 0) e.target.style.backgroundColor = '#dc2626';
        }}
      >
        <span style={{ fontSize: '20px' }}>⛔</span>
        {timeLeft === 0 ? 'Token Expired' : 'DENY THIS TRANSACTION'}
      </button>

      {transactionId && (
        <div style={{
          marginTop: '12px',
          fontSize: '12px',
          color: '#6b7280',
          textAlign: 'center',
          fontFamily: 'monospace'
        }}>
          TX: {transactionId.slice(0, 16)}...
        </div>
      )}
    </div>
  );
}

export default TokenCountdown;
