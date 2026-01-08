import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { transactionService } from '../services/transactionService';
import RiskBadge from '../components/RiskBadge';
import EmptyState from '../components/EmptyState';
import Loader from '../components/Loader';

function TransactionHistorySender({ onNavigate }) {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filters, setFilters] = useState({ status: 'all', risk: 'all' });

  useEffect(() => {
    loadHistory();
  }, [filters]);

  const loadHistory = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await transactionService.getHistory(user.user_id, 'sender', filters, token);
      setTransactions(data.transactions || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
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
        <span>📤</span>
        Sent Transactions
      </h1>
      <p style={{
        fontSize: '16px',
        color: isDark ? '#94a3b8' : '#6b7280',
        marginBottom: '32px'
      }}>
        View all payments you have sent
      </p>

      <div style={{
        backgroundColor: isDark ? '#1e293b' : 'white',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        marginBottom: '24px'
      }}>
        <div style={{
          display: 'flex',
          gap: '16px',
          flexWrap: 'wrap'
        }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '12px',
              fontWeight: '700',
              color: isDark ? '#94a3b8' : '#6b7280',
              marginBottom: '8px'
            }}>
              Risk Level
            </label>
            <select
              value={filters.risk}
              onChange={(e) => setFilters({ ...filters, risk: e.target.value })}
              style={{
                padding: '10px 16px',
                border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                borderRadius: '8px',
                backgroundColor: isDark ? '#0f172a' : 'white',
                color: isDark ? '#f1f5f9' : '#111827',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              <option value="all">All Risks</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </select>
          </div>
        </div>
      </div>

      {loading && <Loader text="Loading transactions..." />}
      {error && (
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
      )}

      {!loading && !error && transactions.length === 0 && (
        <EmptyState
          icon="📤"
          title="No Sent Transactions"
          message="You haven't sent any payments yet"
          action="Create Transaction"
          onAction={() => onNavigate('transaction-form')}
        />
      )}

      {!loading && !error && transactions.length > 0 && (
        <div style={{
          display: 'grid',
          gap: '16px'
        }}>
          {transactions.map((tx, index) => (
            <div
              key={tx.transaction_id || index}
              onClick={() => onNavigate('transaction-details', tx.transaction_id)}
              style={{
                backgroundColor: isDark ? '#1e293b' : 'white',
                borderRadius: '12px',
                padding: '24px',
                boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
                border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
                cursor: 'pointer',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                e.currentTarget.style.transform = 'translateY(-2px)';
                e.currentTarget.style.boxShadow = '0 4px 8px rgba(0,0,0,0.15)';
              }}
              onMouseOut={(e) => {
                e.currentTarget.style.transform = 'translateY(0)';
                e.currentTarget.style.boxShadow = '0 2px 4px rgba(0,0,0,0.1)';
              }}
            >
              <div style={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'flex-start',
                marginBottom: '16px'
              }}>
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '12px',
                    color: isDark ? '#94a3b8' : '#6b7280',
                    marginBottom: '6px'
                  }}>
                    TO
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '700',
                    color: isDark ? '#f1f5f9' : '#111827',
                    marginBottom: '8px'
                  }}>
                    {tx.receiver_upi_id}
                  </div>
                  <div style={{
                    fontSize: '13px',
                    color: isDark ? '#94a3b8' : '#6b7280'
                  }}>
                    {formatDate(tx.created_at)}
                  </div>
                </div>
                <div style={{
                  textAlign: 'right'
                }}>
                  <div style={{
                    fontSize: '24px',
                    fontWeight: '800',
                    color: '#ef4444',
                    marginBottom: '8px'
                  }}>
                    -₹{tx.amount}
                  </div>
                  <RiskBadge level={tx.risk_level} size="sm" />
                </div>
              </div>

              {tx.notes && (
                <div style={{
                  padding: '12px',
                  backgroundColor: isDark ? '#0f172a' : '#f9fafb',
                  borderRadius: '8px',
                  fontSize: '13px',
                  color: isDark ? '#cbd5e1' : '#6b7280',
                  fontStyle: 'italic'
                }}>
                  "{tx.notes}"
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

export default TransactionHistorySender;