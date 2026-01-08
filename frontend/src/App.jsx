import React, { useState } from 'react';
import { AuthProvider, useAuth } from './context/AuthContext';
import { ThemeProvider, useTheme } from './context/ThemeContext';
import { authService } from './services/authService';
import './styles/global.css';

// Import Layouts
import MainLayout from './layouts/MainLayout';

// Import Pages
import Dashboard from './pages/Dashboard';
import SearchBeforePay from './pages/SearchBeforePay';
import TransactionForm from './pages/TransactionForm';
import TransactionDetails from './pages/TransactionDetails';
import TransactionHistorySender from './pages/TransactionHistorySender';
import TransactionHistoryReceiver from './pages/TransactionHistoryReceiver';
import FraudReport from './pages/FraudReport';
import Profile from './pages/Profile';

// ============================================
// LOGIN PAGE
// ============================================
function LoginPage({ onSwitchToSignup }) {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({ login: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authService.login(formData.login, formData.password);
      if (result.access_token) {
        login(result.user, result.access_token);
      } else {
        setError(result.detail || 'Login failed');
      }
    } catch (err) {
      setError(err.message || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: isDark 
        ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: isDark ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.98)',
        borderRadius: '24px',
        boxShadow: isDark
          ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          : '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
        padding: '48px',
        width: '100%',
        maxWidth: '450px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            fontSize: '48px',
            marginBottom: '16px'
          }}>🛡️</div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px'
          }}>
            TruePayID
          </h1>
          <p style={{
            color: isDark ? '#94a3b8' : '#64748b',
            fontSize: '16px'
          }}>
            Secure your UPI payments with AI
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '20px',
            color: '#991b1b',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'grid', gap: '20px' }}>
          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: isDark ? '#e2e8f0' : '#374151',
              marginBottom: '8px'
            }}>
              Email / Phone / UPI ID
            </label>
            <input
              type="text"
              value={formData.login}
              onChange={(e) => setFormData({ ...formData, login: e.target.value })}
              placeholder="krishkpatelsal2005@gmail.com"
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                backgroundColor: isDark ? '#334155' : 'white',
                color: isDark ? '#f1f5f9' : '#111827',
                transition: 'border-color 0.2s'
              }}
            />
          </div>

          <div>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: isDark ? '#e2e8f0' : '#374151',
              marginBottom: '8px'
            }}>
              Password
            </label>
            <input
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              required
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                backgroundColor: isDark ? '#334155' : 'white',
                color: isDark ? '#f1f5f9' : '#111827',
                transition: 'border-color 0.2s'
              }}
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              width: '100%',
              padding: '16px',
              background: loading ? '#94a3b8' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '700',
              cursor: loading ? 'not-allowed' : 'pointer',
              transition: 'all 0.3s',
              boxShadow: loading ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)'
            }}
          >
            {loading ? 'Logging in...' : 'Login'}
          </button>
        </form>

        <p style={{
          textAlign: 'center',
          color: isDark ? '#94a3b8' : '#6b7280',
          fontSize: '14px',
          marginTop: '24px'
        }}>
          Don't have an account?{' '}
          <button
            onClick={onSwitchToSignup}
            style={{
              color: '#3b82f6',
              fontWeight: '600',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Sign up
          </button>
        </p>
      </div>
    </div>
  );
}

// ============================================
// SIGNUP PAGE
// ============================================
function SignupPage({ onSwitchToLogin }) {
  const { login } = useAuth();
  const { isDark } = useTheme();
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState({
    full_name: '',
    upi_id: '',
    phone: '',
    email: '',
    password: ''
  });
  const [otp, setOtp] = useState('');
  const [tempUserId, setTempUserId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSignup = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authService.signup(formData);
      if (result.user_id) {
        setTempUserId(result.user_id);
        setStep(2);
      } else {
        setError(result.detail || 'Signup failed');
      }
    } catch (err) {
      setError(err.message || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOTP = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');

    try {
      const result = await authService.verifyOTP(tempUserId, otp);
      if (result.access_token) {
        login(result.user, result.access_token);
      } else {
        setError(result.detail || 'OTP verification failed');
      }
    } catch (err) {
      setError(err.message || 'Network error. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      background: isDark 
        ? 'linear-gradient(135deg, #0f172a 0%, #1e293b 100%)'
        : 'linear-gradient(135deg, #f8fafc 0%, #e0f2fe 100%)',
      padding: '20px'
    }}>
      <div style={{
        backgroundColor: isDark ? 'rgba(30, 41, 59, 0.95)' : 'rgba(255, 255, 255, 0.98)',
        borderRadius: '24px',
        boxShadow: isDark
          ? '0 25px 50px -12px rgba(0, 0, 0, 0.5)'
          : '0 25px 50px -12px rgba(0, 0, 0, 0.15)',
        padding: '48px',
        width: '100%',
        maxWidth: '500px'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{ fontSize: '48px', marginBottom: '16px' }}>🛡️</div>
          <h1 style={{
            fontSize: '32px',
            fontWeight: '800',
            background: 'linear-gradient(135deg, #3b82f6 0%, #06b6d4 100%)',
            WebkitBackgroundClip: 'text',
            WebkitTextFillColor: 'transparent',
            marginBottom: '8px'
          }}>
            Create Account
          </h1>
          <p style={{
            color: isDark ? '#94a3b8' : '#64748b',
            fontSize: '16px'
          }}>
            {step === 1 ? 'Join TruePayID to secure your payments' : 'Verify your email'}
          </p>
        </div>

        {error && (
          <div style={{
            backgroundColor: '#fee2e2',
            border: '1px solid #fca5a5',
            borderRadius: '8px',
            padding: '12px',
            marginBottom: '20px',
            color: '#991b1b',
            fontSize: '14px'
          }}>
            {error}
          </div>
        )}

        {step === 1 ? (
          <form onSubmit={handleSignup} style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: isDark ? '#e2e8f0' : '#374151',
                marginBottom: '8px'
              }}>Full Name</label>
              <input
                type="text"
                value={formData.full_name}
                onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: isDark ? '#334155' : 'white',
                  color: isDark ? '#f1f5f9' : '#111827',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: isDark ? '#e2e8f0' : '#374151',
                marginBottom: '8px'
              }}>UPI ID</label>
              <input
                type="text"
                value={formData.upi_id}
                onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
                placeholder="yourname@okaxis"
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: isDark ? '#334155' : 'white',
                  color: isDark ? '#f1f5f9' : '#111827',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: isDark ? '#e2e8f0' : '#374151',
                marginBottom: '8px'
              }}>Phone</label>
              <input
                type="tel"
                value={formData.phone}
                onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                placeholder="+919876543210"
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: isDark ? '#334155' : 'white',
                  color: isDark ? '#f1f5f9' : '#111827',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: isDark ? '#e2e8f0' : '#374151',
                marginBottom: '8px'
              }}>Email</label>
              <input
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: isDark ? '#334155' : 'white',
                  color: isDark ? '#f1f5f9' : '#111827',
                  outline: 'none'
                }}
              />
            </div>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: isDark ? '#e2e8f0' : '#374151',
                marginBottom: '8px'
              }}>Password</label>
              <input
                type="password"
                value={formData.password}
                onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                minLength={6}
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: isDark ? '#334155' : 'white',
                  color: isDark ? '#f1f5f9' : '#111827',
                  outline: 'none'
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              {loading ? 'Creating Account...' : 'Create Account'}
            </button>
          </form>
        ) : (
          <form onSubmit={handleVerifyOTP} style={{ display: 'grid', gap: '16px' }}>
            <div>
              <label style={{
                display: 'block',
                fontSize: '14px',
                fontWeight: '600',
                color: isDark ? '#e2e8f0' : '#374151',
                marginBottom: '8px'
              }}>Enter OTP</label>
              <input
                type="text"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                placeholder="123456"
                required
                style={{
                  width: '100%',
                  padding: '12px 16px',
                  border: `2px solid ${isDark ? '#475569' : '#e5e7eb'}`,
                  borderRadius: '12px',
                  fontSize: '16px',
                  backgroundColor: isDark ? '#334155' : 'white',
                  color: isDark ? '#f1f5f9' : '#111827',
                  outline: 'none'
                }}
              />
            </div>
            <button
              type="submit"
              disabled={loading}
              style={{
                width: '100%',
                padding: '16px',
                background: loading ? '#94a3b8' : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                boxShadow: loading ? 'none' : '0 4px 12px rgba(59, 130, 246, 0.3)'
              }}
            >
              {loading ? 'Verifying OTP...' : 'Verify OTP'}
            </button>
          </form>
        )}

        <p style={{
          textAlign: 'center',
          color: isDark ? '#94a3b8' : '#6b7280',
          fontSize: '14px',
          marginTop: '24px'
        }}>
          Already have an account?{' '}
          <button
            onClick={onSwitchToLogin}
            style={{
              color: '#3b82f6',
              fontWeight: '600',
              background: 'none',
              border: 'none',
              cursor: 'pointer',
              textDecoration: 'underline'
            }}
          >
            Login
          </button>
        </p>
      </div>
    </div>
  );
}

// ============================================
// MAIN APP
// ============================================
function App() {
  const [authView, setAuthView] = useState('login');
  const [currentPage, setCurrentPage] = useState('dashboard');
  const [pageData, setPageData] = useState({});
  const { user } = useAuth();
  
  const navigate = (page, data = {}) => {
    setCurrentPage(page);
    setPageData(data);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };
  
  if (!user) {
    return authView === 'login' ? (
      <LoginPage onSwitchToSignup={() => setAuthView('signup')} />
    ) : (
      <SignupPage onSwitchToLogin={() => setAuthView('login')} />
    );
  }
  
  return (
    <MainLayout currentPage={currentPage} onNavigate={navigate}>
      {currentPage === 'dashboard' && <Dashboard onNavigate={navigate} />}
      {currentPage === 'search' && <SearchBeforePay onNavigate={navigate} />}
      {currentPage === 'transaction-form' && <TransactionForm onNavigate={navigate} initialData={pageData} />}
      {currentPage === 'transaction-details' && <TransactionDetails onNavigate={navigate} transactionId={pageData.transactionId || pageData} />}
      {currentPage === 'history-sender' && <TransactionHistorySender onNavigate={navigate} />}
      {currentPage === 'history-receiver' && <TransactionHistoryReceiver onNavigate={navigate} />}
      {currentPage === 'fraud-report' && <FraudReport onNavigate={navigate} />}
      {currentPage === 'profile' && <Profile onNavigate={navigate} />}
    </MainLayout>
  );
}

export default function Root() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <App />
      </AuthProvider>
    </ThemeProvider>
  );
}
