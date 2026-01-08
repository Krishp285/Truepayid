import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { riskService } from '../services/riskService';
import Loader from '../components/Loader';

function FraudReport({ onNavigate }) {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const [formData, setFormData] = useState({
    upi_id: '',
    reason: 'scam_attempt',
    description: ''
  });
  const [submitting, setSubmitting] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.upi_id.trim()) {
      setError('UPI ID is required');
      return;
    }

    setSubmitting(true);
    setError('');
    setSuccess(false);

    try {
      await riskService.reportFraud(formData, token);
      setSuccess(true);
      setFormData({ upi_id: '', reason: 'scam_attempt', description: '' });
      setTimeout(() => {
        onNavigate('dashboard');
      }, 2000);
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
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
        <span>🚨</span>
        Report Fraud
      </h1>
      <p style={{
        fontSize: '16px',
        color: isDark ? '#94a3b8' : '#6b7280',
        marginBottom: '32px'
      }}>
        Help protect the community by reporting suspicious activity
      </p>

      {success && (
        <div style={{
          padding: '20px',
          backgroundColor: '#dcfce7',
          border: '1px solid #bbf7d0',
          borderRadius: '12px',
          color: '#166534',
          textAlign: 'center',
          marginBottom: '24px',
          fontWeight: '600'
        }}>
          ✅ Fraud report submitted successfully! Redirecting...
        </div>
      )}

      {error && (
        <div style={{
          padding: '20px',
          backgroundColor: '#fee2e2',
          border: '1px solid #fecaca',
          borderRadius: '12px',
          color: '#991b1b',
          textAlign: 'center',
          marginBottom: '24px'
        }}>
          {error}
        </div>
      )}

      <div style={{
        backgroundColor: isDark ? '#1e293b' : 'white',
        borderRadius: '16px',
        padding: '32px',
        boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
        border: `1px solid ${isDark ? '#334155' : '#e2e8f0'}`,
        maxWidth: '600px'
      }}>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '700',
              color: isDark ? '#f1f5f9' : '#111827',
              marginBottom: '8px'
            }}>
              Suspicious UPI ID <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="text"
              value={formData.upi_id}
              onChange={(e) => setFormData({ ...formData, upi_id: e.target.value })}
              placeholder="example@upi"
              disabled={submitting}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                borderRadius: '10px',
                fontSize: '16px',
                backgroundColor: isDark ? '#0f172a' : 'white',
                color: isDark ? '#f1f5f9' : '#111827',
                outline: 'none',
                transition: 'border 0.2s'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = isDark ? '#334155' : '#e5e7eb'}
            />
          </div>

          <div style={{ marginBottom: '24px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '700',
              color: isDark ? '#f1f5f9' : '#111827',
              marginBottom: '8px'
            }}>
              Reason <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <select
              value={formData.reason}
              onChange={(e) => setFormData({ ...formData, reason: e.target.value })}
              disabled={submitting}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                borderRadius: '10px',
                fontSize: '16px',
                backgroundColor: isDark ? '#0f172a' : 'white',
                color: isDark ? '#f1f5f9' : '#111827',
                outline: 'none'
              }}
            >
              <option value="scam_attempt">Scam Attempt</option>
              <option value="phishing">Phishing</option>
              <option value="fake_merchant">Fake Merchant</option>
              <option value="stolen_account">Stolen Account</option>
              <option value="other">Other</option>
            </select>
          </div>

          <div style={{ marginBottom: '32px' }}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '700',
              color: isDark ? '#f1f5f9' : '#111827',
              marginBottom: '8px'
            }}>
              Description (Optional)
            </label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              placeholder="Provide additional details about the suspicious activity..."
              disabled={submitting}
              rows={5}
              style={{
                width: '100%',
                padding: '14px 16px',
                border: `2px solid ${isDark ? '#334155' : '#e5e7eb'}`,
                borderRadius: '10px',
                fontSize: '14px',
                backgroundColor: isDark ? '#0f172a' : 'white',
                color: isDark ? '#f1f5f9' : '#111827',
                outline: 'none',
                resize: 'vertical',
                fontFamily: 'inherit'
              }}
              onFocus={(e) => e.target.style.borderColor = '#3b82f6'}
              onBlur={(e) => e.target.style.borderColor = isDark ? '#334155' : '#e5e7eb'}
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            style={{
              width: '100%',
              padding: '16px',
              backgroundColor: submitting ? '#9ca3af' : '#ef4444',
              color: 'white',
              border: 'none',
              borderRadius: '12px',
              fontSize: '16px',
              fontWeight: '700',
              cursor: submitting ? 'not-allowed' : 'pointer',
              transition: 'all 0.2s',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              gap: '8px'
            }}
            onMouseOver={(e) => {
              if (!submitting) e.target.style.backgroundColor = '#dc2626';
            }}
            onMouseOut={(e) => {
              if (!submitting) e.target.style.backgroundColor = '#ef4444';
            }}
          >
            {submitting ? (
              <>
                <Loader size="sm" />
                <span>Submitting...</span>
              </>
            ) : (
              <>
                <span>🚨</span>
                <span>Submit Fraud Report</span>
              </>
            )}
          </button>
        </form>

        <div style={{
          marginTop: '24px',
          padding: '16px',
          backgroundColor: isDark ? '#0f172a' : '#eff6ff',
          borderRadius: '10px',
          fontSize: '13px',
          color: isDark ? '#94a3b8' : '#1e40af',
          lineHeight: '1.6'
        }}>
          <strong>Note:</strong> Your report will be reviewed by our security team. False reports may result in account suspension.
        </div>
      </div>
    </div>
  );
}

export default FraudReport;