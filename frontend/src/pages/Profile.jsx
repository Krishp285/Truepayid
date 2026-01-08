import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { emailService } from '../services/emailService';
import Loader from '../components/Loader';

function Profile({ onNavigate }) {
  const { user, token } = useAuth();
  const { isDark } = useTheme();
  const [preferences, setPreferences] = useState({
    email_on_high_risk: true,
    email_on_fraud_alert: true,
    email_on_transaction: false
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [success, setSuccess] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    loadPreferences();
  }, []);

  const loadPreferences = async () => {
    setLoading(true);
    try {
      const data = await emailService.getPreferences(token);
      setPreferences(data);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  const handleToggle = async (key) => {
    const newPreferences = { ...preferences, [key]: !preferences[key] };
    setPreferences(newPreferences);
    setSaving(true);
    setSuccess('');
    setError('');

    try {
      await emailService.updatePreferences(newPreferences, token);
      setSuccess('Preferences saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.message);
      setPreferences(preferences);
    } finally {
      setSaving(false);
    }
  };

  if (loading) return <Loader text="Loading profile..." />;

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
        <span>👤</span>
        Profile Settings
      </h1>
      <p style={{
        fontSize: '16px',
        color: isDark ? '#94a3b8' : '#6b7280',
        marginBottom: '32px'
      }}>
        Manage your account and notification preferences
      </p>

      {success && (
        <div style={{
          padding: '16px',
          backgroundColor: '#dcfce7',
          border: '1px solid #bbf7d0',
          borderRadius: '12px',
          color: '#166534',
          marginBottom: '24px',
          fontWeight: '600'
        }}>
          ✅ {success}
        </div>
      )}

      {error && (
        <div style={{
          padding: '16px',
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '12px',
          color: '#991b1b',
          marginBottom: '24px'
        }}>
          {error}
        </div>
      )}

      <div style={{
        backgroundColor: isDark ? '#1e293b' : 'white',
        borderRadius: '16px',
        padding: '24px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        marginBottom: '24px'
      }}>
        <h2 style={{
          fontSize: '18px',
          fontWeight: '700',
          color: isDark ? '#f1f5f9' : '#111827',
          marginBottom: '20px'
        }}>
          Account Information
        </h2>

        <div style={{ display: 'grid', gap: '16px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            paddingBottom: '12px'
          }}>
            <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Name</span>
            <span style={{ fontWeight: '600', color: isDark ? '#f1f5f9' : '#111827' }}>
              {user.name}
            </span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            paddingBottom: '12px'
          }}>
            <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>Email</span>
            <span style={{ fontWeight: '600', color: isDark ? '#f1f5f9' : '#111827' }}>
              {user.email}
            </span>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            borderBottom: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            paddingBottom: '12px'
          }}>
            <span style={{ color: isDark ? '#94a3b8' : '#6b7280', fontSize: '14px' }}>UPI ID</span>
            <span style={{ fontWeight: '600', color: isDark ? '#f1f5f9' : '#111827' }}>
              {user.upi_id}
            </span>
          </div>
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
          Email Notifications
        </h2>

        <div style={{ display: 'grid', gap: '20px' }}>
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px',
            backgroundColor: isDark ? '#0f172a' : '#f9fafb',
            borderRadius: '12px'
          }}>
            <div>
              <div style={{
                fontSize: '15px',
                fontWeight: '600',
                color: isDark ? '#f1f5f9' : '#111827',
                marginBottom: '4px'
              }}>
                High Risk Transactions
              </div>
              <div style={{
                fontSize: '13px',
                color: isDark ? '#94a3b8' : '#6b7280'
              }}>
                Get notified when a transaction involves high-risk users
              </div>
            </div>
            <button
              onClick={() => handleToggle('email_on_high_risk')}
              disabled={saving}
              style={{
                width: '52px',
                height: '28px',
                borderRadius: '14px',
                border: 'none',
                backgroundColor: preferences.email_on_high_risk ? '#10b981' : '#d1d5db',
                position: 'relative',
                cursor: saving ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              <div style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: 'white',
                position: 'absolute',
                top: '3px',
                left: preferences.email_on_high_risk ? '27px' : '3px',
                transition: 'left 0.2s'
              }} />
            </button>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px',
            backgroundColor: isDark ? '#0f172a' : '#f9fafb',
            borderRadius: '12px'
          }}>
            <div>
              <div style={{
                fontSize: '15px',
                fontWeight: '600',
                color: isDark ? '#f1f5f9' : '#111827',
                marginBottom: '4px'
              }}>
                Fraud Alerts
              </div>
              <div style={{
                fontSize: '13px',
                color: isDark ? '#94a3b8' : '#6b7280'
              }}>
                Receive alerts about fraud reports and security issues
              </div>
            </div>
            <button
              onClick={() => handleToggle('email_on_fraud_alert')}
              disabled={saving}
              style={{
                width: '52px',
                height: '28px',
                borderRadius: '14px',
                border: 'none',
                backgroundColor: preferences.email_on_fraud_alert ? '#10b981' : '#d1d5db',
                position: 'relative',
                cursor: saving ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              <div style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: 'white',
                position: 'absolute',
                top: '3px',
                left: preferences.email_on_fraud_alert ? '27px' : '3px',
                transition: 'left 0.2s'
              }} />
            </button>
          </div>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            padding: '16px',
            backgroundColor: isDark ? '#0f172a' : '#f9fafb',
            borderRadius: '12px'
          }}>
            <div>
              <div style={{
                fontSize: '15px',
                fontWeight: '600',
                color: isDark ? '#f1f5f9' : '#111827',
                marginBottom: '4px'
              }}>
                Transaction Confirmations
              </div>
              <div style={{
                fontSize: '13px',
                color: isDark ? '#94a3b8' : '#6b7280'
              }}>
                Get an email for every transaction you make
              </div>
            </div>
            <button
              onClick={() => handleToggle('email_on_transaction')}
              disabled={saving}
              style={{
                width: '52px',
                height: '28px',
                borderRadius: '14px',
                border: 'none',
                backgroundColor: preferences.email_on_transaction ? '#10b981' : '#d1d5db',
                position: 'relative',
                cursor: saving ? 'not-allowed' : 'pointer',
                transition: 'background-color 0.2s'
              }}
            >
              <div style={{
                width: '22px',
                height: '22px',
                borderRadius: '50%',
                backgroundColor: 'white',
                position: 'absolute',
                top: '3px',
                left: preferences.email_on_transaction ? '27px' : '3px',
                transition: 'left 0.2s'
              }} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Profile;