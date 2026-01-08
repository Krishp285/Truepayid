import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { transactionService } from '../services/transactionService';
import { riskService } from '../services/riskService';
import RiskBadge from '../components/RiskBadge';
import Loader from '../components/Loader';

function TransactionForm({ onNavigate, initialData = {} }) {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    receiver_upi_id: initialData.recipientUpi || '',
    amount: '',
    notes: ''
  });
  const [riskData, setRiskData] = useState(null);
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState(false);

  useEffect(() => {
    if (formData.receiver_upi_id && formData.receiver_upi_id.length > 3) {
      checkRisk();
    }
  }, [formData.receiver_upi_id]);

  const checkRisk = async () => {
    setChecking(true);
    try {
      const data = await riskService.searchUPI(formData.receiver_upi_id, token);
      setRiskData(data);
    } catch (err) {
      console.error('Risk check failed:', err);
    } finally {
      setChecking(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const txData = {
        sender_upi_id: user.upi_id,
        receiver_upi_id: formData.receiver_upi_id,
        amount: parseFloat(formData.amount),
        notes: formData.notes
      };

      const result = await transactionService.createTransaction(txData, token);
      setSuccess(true);

      setTimeout(() => {
        if (result.token_required) {
          onNavigate('transaction-details', result.transaction_id);
        } else {
          onNavigate('history-sender');
        }
      }, 2000);
    } catch (err) {
      setError(err.message || 'Failed to create transaction');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <h1 style={{
        fontSize: '36px',
        fontWeight: '800',
        marginBottom: '12px',
        color: isDark ? '#f1f5f9' : '#111827',
        display: 'flex',
        alignItems: 'center',
        gap: '12px'
      }}>
        <span>💸</span>
        New Transaction
      </h1>
      <p style={{
        fontSize: '16px',
        color: isDark ? '#94a3b8' : '#6b7280',
        marginBottom: '32px'
      }}>
        Create a secure payment with AI risk assessment
      </p>

      <div style={{
        display: 'grid',
        gridTemplateColumns: riskData ? '1fr 1fr' : '1fr',
        gap: '24px'
      }}>
        <div style={{
          backgroundColor: isDark ? '#1e293b' : 'white',
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
        }}>
          {success ? (
            <div style={{ textAlign: 'center', padding: '40px 20px' }}>
              <div style={{ fontSize: '80px', marginBottom: '20px' }}>✅</div>
              <h2 style={{
                fontSize: '24px',
                fontWeight: '700',
                color: '#10b981',
                marginBottom: '12px'
              }}>
                Transaction Created!
              </h2>
              <p style={{ color: isDark ? '#94a3b8' : '#6b7280' }}>
                Redirecting to transaction details...
              </p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '700',
                  color: isDark ? '#f1f5f9' : '#374151',
                  marginBottom: '8px'
                }}>
                  Recipient UPI ID
                </label>
                <input
                  type="text"
                  value={formData.receiver_upi_id}
                  onChange={(e) => setFormData({ ...formData, receiver_upi_id: e.target.value })}
                  placeholder="recipient@okaxis"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                    borderRadius: '10px',
                    fontSize: '16px',
                    backgroundColor: isDark ? '#0f172a' : 'white',
                    color: isDark ? '#f1f5f9' : '#111827',
                    boxSizing: 'border-box'
                  }}
                />
                {checking && (
                  <div style={{
                    marginTop: '8px',
                    fontSize: '12px',
                    color: '#6b7280'
                  }}>
                    Checking risk...
                  </div>
                )}
              </div>

              <div style={{ marginBottom: '24px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '700',
                  color: isDark ? '#f1f5f9' : '#374151',
                  marginBottom: '8px'
                }}>
                  Amount (₹)
                </label>
                <input
                  type="number"
                  value={formData.amount}
                  onChange={(e) => setFormData({ ...formData, amount: e.target.value })}
                  placeholder="0.00"
                  min="0.01"
                  step="0.01"
                  required
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                    borderRadius: '10px',
                    fontSize: '20px',
                    fontWeight: '700',
                    backgroundColor: isDark ? '#0f172a' : 'white',
                    color: isDark ? '#f1f5f9' : '#111827',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              <div style={{ marginBottom: '32px' }}>
                <label style={{
                  display: 'block',
                  fontSize: '14px',
                  fontWeight: '700',
                  color: isDark ? '#f1f5f9' : '#374151',
                  marginBottom: '8px'
                }}>
                  Notes (Optional)
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  placeholder="Add a note..."
                  rows={3}
                  style={{
                    width: '100%',
                    padding: '14px 16px',
                    border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                    borderRadius: '10px',
                    fontSize: '14px',
                    backgroundColor: isDark ? '#0f172a' : 'white',
                    color: isDark ? '#f1f5f9' : '#111827',
                    fontFamily: 'inherit',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
              </div>

              {error && (
                <div style={{
                  marginBottom: '20px',
                  padding: '12px 16px',
                  backgroundColor: '#fee2e2',
                  border: '1px solid #fecaca',
                  borderRadius: '8px',
                  color: '#991b1b',
                  fontSize: '14px'
                }}>
                  ❌ {error}
                </div>
              )}

              <button
                type="submit"
                disabled={loading || checking}
                style={{
                  width: '100%',
                  padding: '16px',
                  backgroundColor: loading ? '#9ca3af' : '#4f46e5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '700',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s'
                }}
              >
                {loading ? 'Creating Transaction...' : 'Create Transaction'}
              </button>
            </form>
          )}
        </div>

        {riskData && !success && (
          <div style={{
            backgroundColor: isDark ? '#1e293b' : 'white',
            borderRadius: '16px',
            padding: '32px',
            boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
            border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
          }}>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              marginBottom: '20px',
              color: isDark ? '#f1f5f9' : '#111827'
            }}>
              Risk Assessment
            </h3>

            <div style={{ marginBottom: '20px', textAlign: 'center' }}>
              <RiskBadge level={riskData.risk_level} score={riskData.risk_score} size="lg" />
            </div>

            {riskData.ai_recommendation && (
              <div style={{
                padding: '16px',
                backgroundColor: isDark ? '#0f172a' : '#f0f9ff',
                borderRadius: '8px',
                border: `1px solid ${isDark ? '#1e40af' : '#0ea5e9'}`,
                marginBottom: '16px'
              }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: isDark ? '#38bdf8' : '#0369a1',
                  marginBottom: '8px'
                }}>
                  🤖 AI SAYS
                </div>
                <p style={{
                  fontSize: '14px',
                  color: isDark ? '#bae6fd' : '#075985',
                  margin: 0,
                  lineHeight: '1.6'
                }}>
                  {riskData.ai_recommendation}
                </p>
              </div>
            )}

            {riskData.token_required && (
              <div style={{
                padding: '16px',
                backgroundColor: isDark ? '#1e3a8a' : '#eff6ff',
                borderRadius: '8px',
                border: `2px solid #3b82f6`,
                marginBottom: '16px'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: isDark ? '#93c5fd' : '#1e40af',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px'
                }}>
                  <span>⏱️</span>
                  Delayed Settlement
                </div>
                <p style={{
                  fontSize: '13px',
                  color: isDark ? '#bfdbfe' : '#1e40af',
                  margin: 0,
                  lineHeight: '1.5'
                }}>
                  5-minute confirmation window will be required
                </p>
              </div>
            )}

            {riskData.fraud_report_count > 0 && (
              <div style={{
                padding: '16px',
                backgroundColor: '#fee2e2',
                borderRadius: '8px',
                border: '2px solid #ef4444'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: '#991b1b',
                  marginBottom: '8px'
                }}>
                  ⚠️ Warning
                </div>
                <p style={{
                  fontSize: '13px',
                  color: '#7f1d1d',
                  margin: 0
                }}>
                  {riskData.fraud_report_count} fraud report(s) filed
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

export default TransactionForm;