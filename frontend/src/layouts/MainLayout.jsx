import React from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import ThemeToggle from '../components/ThemeToggle';
import ElderlyModeToggle from '../components/ElderlyModeToggle';

function MainLayout({ children, currentPage, onNavigate }) {
  const { user, logout } = useAuth();
  const { isDark } = useTheme();

  const navItems = [
    { id: 'dashboard', label: '🏠 Dashboard' },
    { id: 'search', label: '🔍 Check Before Pay' },
    { id: 'transaction-form', label: '💸 New Transaction' },
    { id: 'history-sender', label: '📤 Sent' },
    { id: 'history-receiver', label: '📥 Received' },
    { id: 'fraud-report', label: '⚠️ Report Fraud' },
    { id: 'profile', label: '👤 Profile' }
  ];

  return (
    <div style={{
      minHeight: '100vh',
      backgroundColor: isDark ? '#0f172a' : '#f8fafc'
    }}>
      <nav style={{
        background: isDark 
          ? 'rgba(30, 41, 59, 0.95)'
          : 'rgba(255, 255, 255, 0.95)',
        borderBottom: isDark ? '1px solid rgba(51, 65, 85, 0.5)' : '1px solid rgba(226, 232, 240, 0.8)',
        padding: '16px 32px',
        boxShadow: isDark
          ? '0 4px 6px -1px rgba(0, 0, 0, 0.3), 0 2px 4px -1px rgba(0, 0, 0, 0.2)'
          : '0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03)',
        position: 'sticky',
        top: 0,
        zIndex: 100,
        backdropFilter: 'blur(20px)'
      }}>
        <div style={{
          maxWidth: '1400px',
          margin: '0 auto',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          flexWrap: 'wrap',
          gap: '16px'
        }}>
          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <div style={{
              display: 'flex',
              alignItems: 'center',
              gap: '12px',
              padding: '8px 16px',
              borderRadius: '12px',
              background: isDark
                ? 'linear-gradient(135deg, rgba(59, 130, 246, 0.1) 0%, rgba(6, 182, 212, 0.05) 100%)'
                : 'linear-gradient(135deg, rgba(59, 130, 246, 0.05) 0%, rgba(6, 182, 212, 0.03) 100%)',
              border: isDark ? '1px solid rgba(59, 130, 246, 0.2)' : '1px solid rgba(59, 130, 246, 0.1)'
            }}>
              <div style={{
                width: '40px',
                height: '40px',
                borderRadius: '10px',
                background: 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                fontSize: '22px',
                boxShadow: '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}>🛡️</div>
              <span style={{
                fontSize: '24px',
                fontWeight: '800',
                background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
                WebkitBackgroundClip: 'text',
                WebkitTextFillColor: 'transparent',
                backgroundClip: 'text',
                letterSpacing: '-0.8px'
              }}>TruePayID</span>
            </div>
          </div>

          <div style={{
            display: 'flex',
            gap: '8px',
            flexWrap: 'wrap',
            alignItems: 'center'
          }}>
            {navItems.map(item => (
              <button
                key={item.id}
                onClick={() => onNavigate(item.id)}
                style={{
                  padding: '10px 18px',
                  background: currentPage === item.id 
                    ? (isDark 
                      ? 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)'
                      : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)')
                    : 'transparent',
                  color: currentPage === item.id ? 'white' : (isDark ? '#cbd5e1' : '#64748b'),
                  border: currentPage === item.id
                    ? 'none'
                    : `1px solid ${isDark ? 'rgba(203, 213, 225, 0.1)' : 'rgba(148, 163, 184, 0.15)'}`,
                  borderRadius: '10px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: currentPage === item.id ? '700' : '600',
                  transition: 'all 0.3s ease',
                  boxShadow: currentPage === item.id ? '0 4px 12px rgba(59, 130, 246, 0.3)' : 'none',
                  letterSpacing: '0.2px'
                }}
                onMouseOver={(e) => {
                  if (currentPage !== item.id) {
                    e.target.style.background = isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(241, 245, 249, 0.8)';
                    e.target.style.color = isDark ? 'white' : '#1e293b';
                    e.target.style.transform = 'translateY(-1px)';
                    e.target.style.borderColor = isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.2)';
                  }
                }}
                onMouseOut={(e) => {
                  if (currentPage !== item.id) {
                    e.target.style.background = 'transparent';
                    e.target.style.color = isDark ? '#cbd5e1' : '#64748b';
                    e.target.style.transform = 'translateY(0)';
                    e.target.style.borderColor = isDark ? 'rgba(203, 213, 225, 0.1)' : 'rgba(148, 163, 184, 0.15)';
                  }
                }}
              >
                {item.label}
              </button>
            ))}
          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '12px'
          }}>
            <ThemeToggle />
            <ElderlyModeToggle />
            
            <div style={{
              padding: '8px 16px',
              backgroundColor: 'rgba(255,255,255,0.1)',
              borderRadius: '6px',
              color: 'white',
              fontSize: '14px',
              fontWeight: '600',
              border: '1px solid rgba(255,255,255,0.2)'
            }}>
              {user?.full_name}
            </div>

            <button
              onClick={logout}
              style={{
                padding: '10px 20px',
                background: 'linear-gradient(135deg, #ef4444 0%, #dc2626 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '700',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                boxShadow: '0 4px 12px rgba(239, 68, 68, 0.3)',
                letterSpacing: '0.3px'
              }}
              onMouseOver={(e) => {
                e.target.style.transform = 'translateY(-2px)';
                e.target.style.boxShadow = '0 6px 16px rgba(239, 68, 68, 0.4)';
              }}
              onMouseOut={(e) => {
                e.target.style.transform = 'translateY(0)';
                e.target.style.boxShadow = '0 4px 12px rgba(239, 68, 68, 0.3)';
              }}
            >
              <span>🚪</span>
              Logout
            </button>
          </div>
        </div>
      </nav>

      <main style={{
        maxWidth: '1400px',
        margin: '0 auto',
        padding: '24px'
      }}>
        {children}
      </main>

      <footer style={{
        textAlign: 'center',
        padding: '24px',
        color: isDark ? '#94a3b8' : '#64748b',
        fontSize: '14px',
        borderTop: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        marginTop: '40px'
      }}>
        <p>🛡️ TruePayID - Your AI-Powered UPI Trust Layer</p>
        <p style={{ marginTop: '8px', fontSize: '12px' }}>
          Protecting {user?.upi_id} | {new Date().getFullYear()}
        </p>
      </footer>
    </div>
  );
}

export default MainLayout;
