import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function Transaction({ transactionId, onNavigate }) {
  const { token } = useAuth();
  const [transaction, setTransaction] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (transactionId) {
      loadTransactionDetails();
    }
  }, [transactionId]);

  const loadTransactionDetails = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await api.getTransactionDetails(transactionId, token);
      setTransaction(data);
    } catch (err) {
      setError(err.message || 'Failed to load transaction details');
    } finally {
      setLoading(false);
    }
  };

  const getRiskColor = (level) => {
    const colors = {
      low: '#10b981',
      medium: '#f59e0b',
      high: '#f97316',
      critical: '#ef4444'
    };
    return colors[level?.toLowerCase()] || '#6b7280';
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'N/A';
    try {
      const date = new Date(dateString);
      return date.toLocaleString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const formatAmount = (amount) => {
    if (!amount) return '₹0.00';
    return `₹${parseFloat(amount).toFixed(2)}`;
  };

  if (!transactionId) {
    return (
      <div style={{
        minHeight: 'calc(100vh - 60px)',
        backgroundColor: '#f3f4f6',
        padding: '40px 20px',
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center'
      }}>
        <div style={{
          textAlign: 'center',
          color: '#6b7280'
        }}>
          <div style={{ fontSize: '60px', marginBottom: '15px' }}>📄</div>
          <p>No transaction selected</p>
          <button
            onClick={() => onNavigate && onNavigate('history')}
            style={{
              marginTop: '20px',
              padding: '10px 20px',
              backgroundColor: '#4f46e5',
              color: 'white',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontWeight: '600'
            }}
          >
            View History
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      backgroundColor: '#f3f4f6',
      padding: '40px 20px'
    }}>
      <div style={{
        maxWidth: '900px',
        margin: '0 auto'
      }}>
        <button
          onClick={() => onNavigate && onNavigate('history')}
          style={{
            padding: '8px 16px',
            backgroundColor: '#e5e7eb',
            color: '#374151',
            border: 'none',
            borderRadius: '6px',
            cursor: 'pointer',
            fontWeight: '600',
            marginBottom: '20px',
            fontSize: '14px'
          }}
        >
          ← Back to History
        </button>

        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          marginBottom: '10px',
          color: '#111827'
        }}>
          Transaction Details
        </h1>

        {loading && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '60px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
            textAlign: 'center',
            color: '#6b7280'
          }}>
            <div style={{ fontSize: '40px', marginBottom: '10px' }}>⏳</div>
            Loading transaction details...
          </div>
        )}

        {error && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              padding: '20px',
              backgroundColor: '#fee2e2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#991b1b',
              textAlign: 'center'
            }}>
              ❌ {error}
            </div>
          </div>
        )}

        {!loading && !error && transaction && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <div style={{
              textAlign: 'center',
              marginBottom: '30px',
              paddingBottom: '30px',
              borderBottom: '2px solid #e5e7eb'
            }}>
              <div style={{
                fontSize: '48px',
                fontWeight: 'bold',
                color: '#111827',
                marginBottom: '10px'
              }}>
                {formatAmount(transaction.amount)}
              </div>
              <div style={{
                display: 'inline-block',
                padding: '8px 20px',
                backgroundColor: getRiskColor(transaction.risk_level),
                color: 'white',
                borderRadius: '20px',
                fontSize: '14px',
                fontWeight: 'bold'
              }}>
                {transaction.risk_level?.toUpperCase() || 'N/A'} RISK
              </div>
            </div>

            <div style={{
              display: 'grid',
              gap: '20px'
            }}>
              <div style={{
                padding: '20px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  fontWeight: '600'
                }}>
                  Transaction ID
                </div>
                <div style={{
                  fontSize: '16px',
                  color: '#111827',
                  fontFamily: 'monospace'
                }}>
                  {transaction.transaction_id}
                </div>
              </div>

              <div style={{
                display: 'grid',
                gridTemplateColumns: '1fr 1fr',
                gap: '20px'
              }}>
                <div style={{
                  padding: '20px',
                  backgroundColor: '#fef3c7',
                  borderRadius: '8px',
                  border: '1px solid #fbbf24'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: '#78350f',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    From (Sender)
                  </div>
                  <div style={{
                    fontSize: '16px',
                    color: '#78350f',
                    fontWeight: '600'
                  }}>
                    {transaction.sender_upi_id}
                  </div>
                </div>

                <div style={{
                  padding: '20px',
                  backgroundColor: '#d1fae5',
                  borderRadius: '8px',
                  border: '1px solid #6ee7b7'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: '#065f46',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    To (Receiver)
                  </div>
                  <div style={{
                    fontSize: '16px',
                    color: '#065f46',
                    fontWeight: '600'
                  }}>
                    {transaction.receiver_upi_id}
                  </div>
                </div>
              </div>

              <div style={{
                padding: '20px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  fontSize: '12px',
                  color: '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  fontWeight: '600'
                }}>
                  Timestamp
                </div>
                <div style={{
                  fontSize: '16px',
                  color: '#111827'
                }}>
                  {formatDate(transaction.created_at)}
                </div>
              </div>

              {transaction.risk_score !== undefined && (
                <div style={{
                  padding: '20px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    Risk Score
                  </div>
                  <div style={{
                    fontSize: '24px',
                    color: '#111827',
                    fontWeight: 'bold'
                  }}>
                    {transaction.risk_score}/100
                  </div>
                </div>
              )}

              {transaction.ai_recommendation && (
                <div style={{
                  padding: '20px',
                  backgroundColor: '#eff6ff',
                  borderRadius: '8px',
                  border: '1px solid #bfdbfe'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: '#1e40af',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    💡 AI Recommendation
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#1e40af',
                    lineHeight: '1.6'
                  }}>
                    {transaction.ai_recommendation}
                  </div>
                </div>
              )}

              {transaction.notes && (
                <div style={{
                  padding: '20px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    fontSize: '12px',
                    color: '#6b7280',
                    marginBottom: '8px',
                    textTransform: 'uppercase',
                    fontWeight: '600'
                  }}>
                    Notes
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#374151',
                    fontStyle: 'italic'
                  }}>
                    {transaction.notes}
                  </div>
                </div>
              )}

              <div style={{
                padding: '15px',
                backgroundColor: '#f0fdf4',
                borderRadius: '8px',
                border: '1px solid #86efac',
                fontSize: '12px',
                color: '#166534'
              }}>
                <strong>Security Note:</strong> This transaction has been analyzed by our AI-powered risk engine to ensure your safety.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default Transaction;
