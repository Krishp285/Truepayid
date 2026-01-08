import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function History({ onNavigate }) {
  const { user, token } = useAuth();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [role, setRole] = useState('sender');

  useEffect(() => {
    loadHistory();
  }, [role]);

  const loadHistory = async () => {
    setLoading(true);
    setError('');

    try {
      const data = await api.getHistory(user.user_id, token, role);
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message || 'Failed to load transaction history');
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
      return date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
      });
    } catch {
      return dateString;
    }
  };

  const formatAmount = (amount) => {
    if (!amount) return '₹0.00';
    return `₹${parseFloat(amount).toFixed(2)}`;
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      backgroundColor: '#f3f4f6',
      padding: '40px 20px'
    }}>
      <div style={{
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          marginBottom: '10px',
          color: '#111827'
        }}>
          Transaction History
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#6b7280',
          marginBottom: '30px'
        }}>
          View and manage your past transactions
        </p>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '20px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '30px'
        }}>
          <div style={{
            display: 'flex',
            gap: '10px',
            marginBottom: '20px'
          }}>
            <button
              onClick={() => setRole('sender')}
              style={{
                padding: '10px 20px',
                backgroundColor: role === 'sender' ? '#4f46e5' : '#e5e7eb',
                color: role === 'sender' ? 'white' : '#374151',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Sent
            </button>
            <button
              onClick={() => setRole('receiver')}
              style={{
                padding: '10px 20px',
                backgroundColor: role === 'receiver' ? '#4f46e5' : '#e5e7eb',
                color: role === 'receiver' ? 'white' : '#374151',
                border: 'none',
                borderRadius: '8px',
                fontWeight: '600',
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
            >
              Received
            </button>
          </div>

          {loading && (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6b7280'
            }}>
              <div style={{
                fontSize: '40px',
                marginBottom: '10px'
              }}>
                ⏳
              </div>
              Loading transactions...
            </div>
          )}

          {error && (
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
          )}

          {!loading && !error && transactions.length === 0 && (
            <div style={{
              textAlign: 'center',
              padding: '40px',
              color: '#6b7280'
            }}>
              <div style={{
                fontSize: '60px',
                marginBottom: '15px'
              }}>
                📭
              </div>
              <p style={{
                fontSize: '18px',
                marginBottom: '10px',
                fontWeight: '600'
              }}>
                No transactions found
              </p>
              <p style={{
                fontSize: '14px'
              }}>
                You haven't {role === 'sender' ? 'sent' : 'received'} any transactions yet
              </p>
            </div>
          )}

          {!loading && !error && transactions.length > 0 && (
            <div style={{
              display: 'grid',
              gap: '15px'
            }}>
              {transactions.map((tx, index) => (
                <div
                  key={tx.transaction_id || index}
                  style={{
                    padding: '20px',
                    backgroundColor: '#f9fafb',
                    borderRadius: '8px',
                    border: '1px solid #e5e7eb',
                    cursor: 'pointer',
                    transition: 'all 0.2s'
                  }}
                  onMouseOver={(e) => {
                    e.currentTarget.style.borderColor = '#4f46e5';
                    e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
                  }}
                  onMouseOut={(e) => {
                    e.currentTarget.style.borderColor = '#e5e7eb';
                    e.currentTarget.style.boxShadow = 'none';
                  }}
                  onClick={() => onNavigate && onNavigate('transaction', tx.transaction_id)}
                >
                  <div style={{
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'flex-start',
                    marginBottom: '15px'
                  }}>
                    <div style={{ flex: 1 }}>
                      <div style={{
                        fontSize: '14px',
                        color: '#6b7280',
                        marginBottom: '5px'
                      }}>
                        {role === 'sender' ? 'To' : 'From'}
                      </div>
                      <div style={{
                        fontSize: '18px',
                        fontWeight: '600',
                        color: '#111827'
                      }}>
                        {role === 'sender' ? tx.receiver_upi_id : tx.sender_upi_id}
                      </div>
                    </div>
                    <div style={{
                      fontSize: '20px',
                      fontWeight: 'bold',
                      color: role === 'sender' ? '#dc2626' : '#059669'
                    }}>
                      {role === 'sender' ? '-' : '+'} {formatAmount(tx.amount)}
                    </div>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: 'repeat(auto-fit, minmax(150px, 1fr))',
                    gap: '15px',
                    marginBottom: '15px'
                  }}>
                    <div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Date
                      </div>
                      <div style={{
                        fontSize: '14px',
                        color: '#374151'
                      }}>
                        {formatDate(tx.created_at)}
                      </div>
                    </div>

                    <div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Risk Level
                      </div>
                      <span style={{
                        display: 'inline-block',
                        padding: '4px 12px',
                        backgroundColor: getRiskColor(tx.risk_level),
                        color: 'white',
                        borderRadius: '12px',
                        fontSize: '12px',
                        fontWeight: '600'
                      }}>
                        {tx.risk_level?.toUpperCase() || 'N/A'}
                      </span>
                    </div>

                    <div>
                      <div style={{
                        fontSize: '12px',
                        color: '#6b7280',
                        marginBottom: '4px'
                      }}>
                        Status
                      </div>
                      <div style={{
                        fontSize: '14px',
                        color: '#374151',
                        fontWeight: '600'
                      }}>
                        {tx.status || 'completed'}
                      </div>
                    </div>
                  </div>

                  {tx.notes && (
                    <div style={{
                      fontSize: '14px',
                      color: '#6b7280',
                      fontStyle: 'italic',
                      paddingTop: '10px',
                      borderTop: '1px solid #e5e7eb'
                    }}>
                      Note: {tx.notes}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>

        <div style={{
          textAlign: 'center',
          marginTop: '20px'
        }}>
          <button
            onClick={() => onNavigate && onNavigate('dashboard')}
            style={{
              padding: '12px 24px',
              backgroundColor: '#e5e7eb',
              color: '#374151',
              border: 'none',
              borderRadius: '8px',
              fontSize: '14px',
              fontWeight: '600',
              cursor: 'pointer',
              transition: 'background-color 0.2s'
            }}
            onMouseOver={(e) => e.target.style.backgroundColor = '#d1d5db'}
            onMouseOut={(e) => e.target.style.backgroundColor = '#e5e7eb'}
          >
            ← Back to Dashboard
          </button>
        </div>
      </div>
    </div>
  );
}

export default History;
