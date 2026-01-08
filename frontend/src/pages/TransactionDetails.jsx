import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { transactionService } from '../services/transactionService';
import TokenCountdown from '../components/TokenCountdown';
import RiskBadge from '../components/RiskBadge';
import RiskProgress from '../components/RiskProgress';
import Loader from '../components/Loader';

function TransactionDetails({ transactionId, onNavigate }) {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [denying, setDenying] = useState(false);

  useEffect(() => {
    if (transactionId) {
      loadDetails();
    }
  }, [transactionId]);

  const loadDetails = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await transactionService.getDetails(transactionId, token);
      setTransaction(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleDeny = async () => {
    setDenying(true);
    try {
      await transactionService.denyToken(transactionId, token);
      await loadDetails();
      alert('Transaction successfully denied!');
    } catch (err) {
      alert(`Failed to deny: ${err.message}`);
    } finally {
      setDenying(false);
    }
  };

  if (loading) return <Loader text="Loading transaction details..." />;
  if (error) return (
    <div style={{
      padding: '20px',
      backgroundColor: '#fee2e2',
      border: '1px solid #fecaca',
      borderRadius: '8px',
      color: '#991b1b',
      textAlign: 'center'
    }}>
      {error}
    </div>
  );
  if (!transaction) return <div>Transaction not found</div>;

  return (
    <div className="fade-in">
      <button
        onClick={() => onNavigate('dashboard')}
        style={{
          background: 'none',
          border: 'none',
          color: '#3b82f6',
          fontSize: '14px',
          fontWeight: '600',
          cursor: 'pointer',
          marginBottom: '16px',
          display: 'flex',
          alignItems: 'center',
          gap: '6px'
        }}
      >
        ← Back to Dashboard
      </button>

      <h1 style={{
        fontSize: '36px',
        fontWeight: '800',
        marginBottom: '12px',
        color: isDark ? '#f1f5f9' : '#111827',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <span>🔍</span>
        Transaction Details
      </h1>

      {transaction.token_status === 'pending' && (
        <TokenCountdown
          createdAt={transaction.created_at}
          onDeny={handleDeny}
          disabled={denying}
        />
      )}

      <div style={{
        display: 'grid',
        gap: '24px',
        marginTop: '24px'
      }}>
        <div style={{
          backgroundColor: isDark ? '#1e293b' : 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDark ? '#f1f5f9' : '#111827',
            marginBottom: '20px'
          }}>
            Payment Information
          </h2>

          <div style={{ display: 'grid', gap: '16px' }}>
            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              paddingBottom: '12px'
            }}>
              <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Amount</span>
              <span style={{ fontSize: '20px', fontWeight: '800', color: isDark ? '#f1f5f9' : '#111827' }}>
                ₹{transaction.amount}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              paddingBottom: '12px'
            }}>
              <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Sender UPI</span>
              <span style={{ fontWeight: '600', color: isDark ? '#f1f5f9' : '#111827' }}>
                {transaction.sender_upi_id}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              paddingBottom: '12px'
            }}>
              <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Receiver UPI</span>
              <span style={{ fontWeight: '600', color: isDark ? '#f1f5f9' : '#111827' }}>
                {transaction.receiver_upi_id}
              </span>
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              paddingBottom: '12px'
            }}>
              <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Risk Level</span>
              <RiskBadge level={transaction.risk_level} size="md" />
            </div>

            <div style={{
              display: 'flex',
              justifyContent: 'space-between',
              borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
              paddingBottom: '12px'
            }}>
              <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Token Status</span>
              <span style={{
                padding: '4px 12px',
                borderRadius: '12px',
                fontSize: '12px',
                fontWeight: '700',
                backgroundColor: transaction.token_status === 'approved' ? '#dcfce7' : 
                                transaction.token_status === 'denied' ? '#fee2e2' : '#fef3c7',
                color: transaction.token_status === 'approved' ? '#166534' : 
                       transaction.token_status === 'denied' ? '#991b1b' : '#92400e'
              }}>
                {transaction.token_status.toUpperCase()}
              </span>
            </div>

            {transaction.notes && (
              <div style={{
                padding: '16px',
                backgroundColor: isDark ? '#0f172a' : '#f9fafb',
                borderRadius: '8px',
                marginTop: '8px'
              }}>
                <div style={{
                  fontSize: '12px',
                  color: isDark ? '#94a3b8' : '#6b7280',
                  marginBottom: '6px'
                }}>
                  Notes
                </div>
                <div style={{
                  fontSize: '14px',
                  color: isDark ? '#cbd5e1' : '#374151',
                  fontStyle: 'italic'
                }}>
                  "{transaction.notes}"
                </div>
              </div>
            )}
          </div>
        </div>

        <div style={{
          backgroundColor: isDark ? '#1e293b' : 'white',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
        }}>
          <h2 style={{
            fontSize: '18px',
            fontWeight: '700',
            color: isDark ? '#f1f5f9' : '#111827',
            marginBottom: '20px'
          }}>
            Risk Assessment
          </h2>

          {transaction.trust_score && (
            <div style={{ marginBottom: '20px' }}>
              <div style={{
                fontSize: '12px',
                color: isDark ? '#94a3b8' : '#6b7280',
                marginBottom: '8px'
              }}>
                Trust Score
              </div>
              <RiskProgress score={transaction.trust_score} />
            </div>
          )}

          <div style={{
            fontSize: '14px',
            color: isDark ? '#cbd5e1' : '#374151',
            lineHeight: '1.6'
          }}>
            {transaction.ai_recommendation || 'No additional risk information available'}
          </div>
        </div>
      </div>
    </div>
  );
}

export default TransactionDetails;