import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { transactionService } from '../services/transactionService';
import RiskBadge from '../components/RiskBadge';
import Loader from '../components/Loader';

function Dashboard({ onNavigate }) {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const [recentTransactions, setRecentTransactions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState({ total: 0, highRisk: 0, lastWeek: 0 });

  useEffect(() => {
    loadDashboardData();
  }, []);

  const loadDashboardData = async () => {
    try {
      const [sentData, receivedData] = await Promise.all([
        transactionService.getHistory(user.user_id, 'sender', {}, token).catch(() => ({ transactions: [] })),
        transactionService.getHistory(user.user_id, 'receiver', {}, token).catch(() => ({ transactions: [] }))
      ]);

      const allTx = [...(sentData.transactions || []), ...(receivedData.transactions || [])];
      const sorted = allTx.sort((a, b) => new Date(b.created_at) - new Date(a.created_at)).slice(0, 5);
      setRecentTransactions(sorted);

      const oneWeekAgo = new Date();
      oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
      const lastWeekCount = allTx.filter(tx => new Date(tx.created_at) > oneWeekAgo).length;
      const highRiskCount = allTx.filter(tx => ['high', 'critical'].includes(tx.risk_level?.toLowerCase())).length;

      setStats({
        total: allTx.length,
        highRisk: highRiskCount,
        lastWeek: lastWeekCount
      });
    } catch (err) {
      console.error('Failed to load dashboard data:', err);
    } finally {
      setLoading(false);
    }
  };

  const actionCards = [
    {
      id: 'search',
      icon: '🔍',
      title: 'Check Before You Pay',
      description: 'Search any UPI ID to see risk score and fraud alerts before sending money',
      color: '#4f46e5',
      highlight: true
    },
    {
      id: 'transaction-form',
      icon: '💸',
      title: 'New Transaction',
      description: 'Initiate a secure payment with AI risk assessment',
      color: '#10b981'
    },
    {
      id: 'history-sender',
      icon: '📤',
      title: 'Sent Transactions',
      description: 'View all payments you have sent with risk analysis',
      color: '#f59e0b'
    },
    {
      id: 'history-receiver',
      icon: '📥',
      title: 'Received Payments',
      description: 'Track incoming payments and verify senders',
      color: '#6366f1'
    },
    {
      id: 'fraud-report',
      icon: '⚠️',
      title: 'Report Fraud',
      description: 'Help the community by reporting suspicious activity',
      color: '#ef4444'
    },
    {
      id: 'profile',
      icon: '👤',
      title: 'Your Profile',
      description: 'Manage account settings and preferences',
      color: '#8b5cf6'
    }
  ];

  return (
    <div className="fade-in">
      <div style={{
        background: isDark 
          ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)'
          : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(248, 250, 252, 1) 100%)',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: isDark
          ? '0 10px 40px rgba(0, 0, 0, 0.3), 0 0 0 1px rgba(59, 130, 246, 0.2)'
          : '0 10px 40px rgba(0, 0, 0, 0.08), 0 0 0 1px rgba(226, 232, 240, 0.5)',
        marginBottom: '32px',
        borderLeft: `6px solid #3b82f6`,
        position: 'relative',
        overflow: 'hidden'
      }}>
        {/* Decorative gradient overlay */}
        <div style={{
          position: 'absolute',
          top: 0,
          right: 0,
          width: '300px',
          height: '300px',
          background: 'radial-gradient(circle, rgba(59, 130, 246, 0.15) 0%, transparent 70%)',
          borderRadius: '50%',
          transform: 'translate(30%, -30%)',
          pointerEvents: 'none'
        }}></div>
        
        <div style={{ position: 'relative', zIndex: 1 }}>
          <div style={{
            display: 'inline-block',
            padding: '8px 16px',
            background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
            borderRadius: '10px',
            marginBottom: '16px',
            fontSize: '24px',
            boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
          }}>👋</div>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '800',
            marginBottom: '12px',
            color: isDark ? '#f1f5f9' : '#0f172a',
            letterSpacing: '-1px'
          }}>
            Welcome back, {user.full_name}!
          </h1>
          <p style={{
            fontSize: '17px',
            color: isDark ? '#cbd5e1' : '#64748b',
            fontWeight: '500',
            lineHeight: '1.6'
          }}>
            🛡️ Your secure payment dashboard • Protected by AI
          </p>
        </div>
      </div>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
      }}>
        <div style={{
          padding: '28px',
          background: isDark ? 
            'linear-gradient(135deg, #1e3a8a 0%, #3b82f6 100%)' :
            'linear-gradient(135deg, #dbeafe 0%, #bfdbfe 100%)',
          borderRadius: '20px',
          boxShadow: '0 8px 24px rgba(59, 130, 246, 0.2)',
          border: `2px solid ${isDark ? '#3b82f6' : '#60a5fa'}`,
          transition: 'all 0.3s ease',
          cursor: 'pointer'
        }}
        onMouseOver={(e) => {
          e.currentTarget.style.transform = 'translateY(-4px)';
          e.currentTarget.style.boxShadow = '0 12px 32px rgba(59, 130, 246, 0.3)';
        }}
        onMouseOut={(e) => {
          e.currentTarget.style.transform = 'translateY(0)';
          e.currentTarget.style.boxShadow = '0 8px 24px rgba(59, 130, 246, 0.2)';
        }}
        >
          <div style={{ 
            fontSize: '42px', 
            fontWeight: '900', 
            color: isDark ? '#fff' : '#1e40af',
            marginBottom: '8px'
          }}>{stats.total}</div>
          <div style={{ 
            fontSize: '15px', 
            color: isDark ? 'rgba(255,255,255,0.9)' : '#1e40af', 
            fontWeight: '600'
          }}>
            Total Transactions
            </div>
          </div>
          
          <div style={{
            padding: '28px',
            background: isDark ? 
              'linear-gradient(135deg, #854d0e 0%, #f59e0b 100%)' :
              'linear-gradient(135deg, #fef3c7 0%, #fde68a 100%)',
            borderRadius: '20px',
            boxShadow: '0 8px 24px rgba(245, 158, 11, 0.2)',
            border: `2px solid ${isDark ? '#f59e0b' : '#fbbf24'}`,
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = '0 12px 32px rgba(245, 158, 11, 0.3)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = '0 8px 24px rgba(245, 158, 11, 0.2)';
          }}
          >
            <div style={{ 
              fontSize: '42px', 
              fontWeight: '900', 
              color: isDark ? '#fff' : '#92400e',
              marginBottom: '8px'
            }}>{stats.lastWeek}</div>
            <div style={{ 
              fontSize: '15px', 
              color: isDark ? 'rgba(255,255,255,0.9)' : '#92400e', 
              fontWeight: '600'
            }}>
              Last 7 Days
            </div>
          </div>
          
          <div style={{
            padding: '28px',
            background: isDark ? 
              (stats.highRisk > 0 ? 'linear-gradient(135deg, #7f1d1d 0%, #ef4444 100%)' : 'linear-gradient(135deg, #065f46 0%, #10b981 100%)') :
              (stats.highRisk > 0 ? 'linear-gradient(135deg, #fee2e2 0%, #fecaca 100%)' : 'linear-gradient(135deg, #d1fae5 0%, #a7f3d0 100%)'),
            borderRadius: '20px',
            boxShadow: stats.highRisk > 0 ? '0 8px 24px rgba(239, 68, 68, 0.2)' : '0 8px 24px rgba(16, 185, 129, 0.2)',
            border: `2px solid ${isDark ? (stats.highRisk > 0 ? '#ef4444' : '#10b981') : (stats.highRisk > 0 ? '#f87171' : '#34d399')}`,
            transition: 'all 0.3s ease',
            cursor: 'pointer'
          }}
          onMouseOver={(e) => {
            e.currentTarget.style.transform = 'translateY(-4px)';
            e.currentTarget.style.boxShadow = stats.highRisk > 0 ? '0 12px 32px rgba(239, 68, 68, 0.3)' : '0 12px 32px rgba(16, 185, 129, 0.3)';
          }}
          onMouseOut={(e) => {
            e.currentTarget.style.transform = 'translateY(0)';
            e.currentTarget.style.boxShadow = stats.highRisk > 0 ? '0 8px 24px rgba(239, 68, 68, 0.2)' : '0 8px 24px rgba(16, 185, 129, 0.2)';
          }}
          >
            <div style={{ 
              fontSize: '42px', 
              fontWeight: '900', 
              color: isDark ? '#fff' : (stats.highRisk > 0 ? '#991b1b' : '#166534'),
              marginBottom: '8px'
            }}>
              {stats.highRisk}
            </div>
            <div style={{ 
              fontSize: '15px', 
              color: isDark ? 'rgba(255,255,255,0.9)' : (stats.highRisk > 0 ? '#991b1b' : '#166534'), 
              fontWeight: '600'
            }}>
              High Risk Alerts
            </div>
          </div>
        </div>

      <h2 style={{
        fontSize: '24px',
        fontWeight: '700',
        marginBottom: '20px',
        color: isDark ? '#f1f5f9' : '#111827'
      }}>
        Quick Actions
      </h2>

      <div style={{
        display: 'grid',
        gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))',
        gap: '20px',
        marginBottom: '40px'
      }}>
        {actionCards.map(card => (
          <button
            key={card.id}
            onClick={() => onNavigate(card.id)}
            style={{
              backgroundColor: isDark ? '#1e293b' : 'white',
              border: `2px solid ${card.highlight ? card.color : (isDark ? '#334155' : '#e5e7eb')}`,
              borderRadius: '16px',
              padding: '24px',
              cursor: 'pointer',
              textAlign: 'left',
              transition: 'all 0.2s',
              boxShadow: card.highlight ? `0 4px 12px ${card.color}40` : '0 2px 4px rgba(0,0,0,0.1)',
              position: 'relative',
              overflow: 'hidden'
            }}
            onMouseOver={(e) => {
              e.currentTarget.style.transform = 'translateY(-4px)';
              e.currentTarget.style.boxShadow = `0 8px 16px ${card.color}60`;
            }}
            onMouseOut={(e) => {
              e.currentTarget.style.transform = 'translateY(0)';
              e.currentTarget.style.boxShadow = card.highlight ? `0 4px 12px ${card.color}40` : '0 2px 4px rgba(0,0,0,0.1)';
            }}
          >
            {card.highlight && (
              <div style={{
                position: 'absolute',
                top: '12px',
                right: '12px',
                padding: '4px 12px',
                backgroundColor: card.color,
                color: 'white',
                borderRadius: '12px',
                fontSize: '10px',
                fontWeight: '700',
                textTransform: 'uppercase'
              }}>
                Recommended
              </div>
            )}
            <div style={{ fontSize: '48px', marginBottom: '12px' }}>{card.icon}</div>
            <h3 style={{
              fontSize: '18px',
              fontWeight: '700',
              marginBottom: '8px',
              color: isDark ? '#f1f5f9' : '#111827'
            }}>
              {card.title}
            </h3>
            <p style={{
              fontSize: '14px',
              color: isDark ? '#94a3b8' : '#6b7280',
              margin: 0,
              lineHeight: '1.5'
            }}>
              {card.description}
            </p>
          </button>
        ))}
      </div>

      {loading ? (
        <Loader text="Loading recent activity..." />
      ) : recentTransactions.length > 0 ? (
        <div>
          <h2 style={{
            fontSize: '24px',
            fontWeight: '700',
            marginBottom: '20px',
            color: isDark ? '#f1f5f9' : '#111827'
          }}>
            Recent Activity
          </h2>
          <div style={{
            backgroundColor: isDark ? '#1e293b' : 'white',
            borderRadius: '16px',
            padding: '24px',
            boxShadow: '0 2px 4px rgba(0,0,0,0.1)',
            border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`
          }}>
            {recentTransactions.map((tx, index) => (
              <div
                key={tx.transaction_id || index}
                style={{
                  padding: '16px',
                  borderBottom: index < recentTransactions.length - 1 ? `1px solid ${isDark ? '#334155' : '#e5e7eb'}` : 'none',
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  cursor: 'pointer'
                }}
                onClick={() => onNavigate('transaction-details', tx.transaction_id)}
              >
                <div style={{ flex: 1 }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: isDark ? '#f1f5f9' : '#374151',
                    marginBottom: '4px'
                  }}>
                    {tx.sender_upi_id === user.upi_id ? '→ ' : '← '}
                    {tx.sender_upi_id === user.upi_id ? tx.receiver_upi_id : tx.sender_upi_id}
                  </div>
                  <div style={{
                    fontSize: '12px',
                    color: isDark ? '#94a3b8' : '#6b7280'
                  }}>
                    {new Date(tx.created_at).toLocaleString()}
                  </div>
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '12px'
                }}>
                  {tx.risk_level && <RiskBadge level={tx.risk_level} size="sm" />}
                  <div style={{
                    fontSize: '16px',
                    fontWeight: '700',
                    color: tx.sender_upi_id === user.upi_id ? '#ef4444' : '#10b981'
                  }}>
                    {tx.sender_upi_id === user.upi_id ? '-' : '+'}₹{tx.amount}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      ) : null}

      <div style={{
        marginTop: '32px',
        padding: '20px',
        backgroundColor: isDark ? '#1e293b' : '#fef3c7',
        border: `2px solid ${isDark ? '#334155' : '#fbbf24'}`,
        borderRadius: '12px'
      }}>
        <h4 style={{
          fontSize: '16px',
          fontWeight: '700',
          marginBottom: '12px',
          color: isDark ? '#fbbf24' : '#92400e',
          display: 'flex',
          alignItems: 'center',
          gap: '8px'
        }}>
          <span>💡</span>
          Security Tips
        </h4>
        <ul style={{
          margin: 0,
          paddingLeft: '24px',
          color: isDark ? '#fde68a' : '#78350f',
          fontSize: '14px',
          lineHeight: '1.8'
        }}>
          <li>Always use "Check Before You Pay" for new recipients</li>
          <li>Review token countdown carefully before auto-approval</li>
          <li>Report any suspicious activity immediately</li>
          <li>Never share your OTP or password with anyone</li>
        </ul>
      </div>
    </div>
  );
}

export default Dashboard;
