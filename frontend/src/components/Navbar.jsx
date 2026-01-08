import React from 'react';
import { useAuth } from '../context/AuthContext';

function Navbar({ currentPage, onNavigate }) {
  const { user } = useAuth();

  const navItems = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'search', label: 'Search UPI' },
    { id: 'history', label: 'History' }
  ];

  return (
    <nav style={{
      backgroundColor: '#4f46e5',
      padding: '15px 30px',
      color: 'white',
      boxShadow: '0 2px 4px rgba(0,0,0,0.1)'
    }}>
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        maxWidth: '1200px',
        margin: '0 auto'
      }}>
        <div style={{
          fontSize: '24px',
          fontWeight: 'bold',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          🛡️ TruePayID
        </div>

        <div style={{
          display: 'flex',
          gap: '20px',
          alignItems: 'center'
        }}>
          {navItems.map(item => (
            <button
              key={item.id}
              onClick={() => onNavigate(item.id)}
              style={{
                background: currentPage === item.id ? '#6366f1' : 'transparent',
                color: 'white',
                border: 'none',
                padding: '8px 16px',
                borderRadius: '6px',
                cursor: 'pointer',
                fontWeight: currentPage === item.id ? 'bold' : 'normal',
                fontSize: '14px',
                transition: 'all 0.2s'
              }}
              onMouseOver={(e) => {
                if (currentPage !== item.id) {
                  e.target.style.backgroundColor = '#5b21b6';
                }
              }}
              onMouseOut={(e) => {
                if (currentPage !== item.id) {
                  e.target.style.backgroundColor = 'transparent';
                }
              }}
            >
              {item.label}
            </button>
          ))}

          <div style={{
            marginLeft: '20px',
            paddingLeft: '20px',
            borderLeft: '2px solid rgba(255,255,255,0.3)',
            fontSize: '14px'
          }}>
            {user?.full_name}
          </div>
        </div>
      </div>
    </nav>
  );
}

export default Navbar;
