import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { riskService } from '../services/riskService';
import { useRisk } from '../hooks/useRisk';
import RiskBadge from '../components/RiskBadge';
import RiskProgress from '../components/RiskProgress';
import LocationMismatchAlert from '../components/LocationMismatchAlert';
import Loader from '../components/Loader';

function SearchBeforePay({ onNavigate }) {
  const { token } = useAuth();
  const { isDark } = useTheme();
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

  const { shouldWarn, riskText } = useRisk(result?.risk_level, result?.risk_score);

  const handleSearch = async (e) => {
    e.preventDefault();
    if (!upiId.trim()) {
      setError('Please enter a UPI ID');
      return;
    }

    setLoading(true);
    setError('');
    setResult(null);

    try {
      const data = await riskService.searchUPI(upiId.trim(), token);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to search UPI ID');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fade-in">
      <div style={{
        background: isDark 
          ? 'linear-gradient(135deg, rgba(30, 41, 59, 0.8) 0%, rgba(15, 23, 42, 0.9) 100%)'
          : 'linear-gradient(135deg, rgba(255, 255, 255, 0.95) 0%, rgba(239, 246, 255, 1) 100%)',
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
          }}>🔍</div>
          <h1 style={{
            fontSize: '36px',
            fontWeight: '800',
            marginBottom: '12px',
            color: isDark ? '#f1f5f9' : '#0f172a',
            letterSpacing: '-1px'
          }}>
            Check Before You Pay
          </h1>
          <p style={{
            fontSize: '17px',
            color: isDark ? '#cbd5e1' : '#64748b',
            fontWeight: '500',
            lineHeight: '1.6',
            marginBottom: '16px'
          }}>
            Enter any UPI ID to see AI-powered risk assessment and fraud history
          </p>
          <div style={{
            padding: '14px 20px',
            backgroundColor: isDark 
              ? 'rgba(59, 130, 246, 0.15)' 
              : 'rgba(59, 130, 246, 0.08)',
            border: `2px solid ${isDark ? 'rgba(59, 130, 246, 0.3)' : 'rgba(59, 130, 246, 0.2)'}`,
            borderRadius: '12px',
            fontSize: '15px',
            color: isDark ? '#93c5fd' : '#1e40af',
            fontWeight: '600',
            display: 'flex',
            alignItems: 'center',
            gap: '10px'
          }}>
            <span style={{ fontSize: '18px' }}>💡</span>
            Always check before sending money to unknown recipients
          </div>
        </div>
      </div>

      <div style={{
        backgroundColor: isDark 
          ? 'rgba(30, 41, 59, 0.6)'
          : 'white',
        borderRadius: '20px',
        padding: '40px',
        boxShadow: isDark
          ? '0 10px 40px rgba(0, 0, 0, 0.3)'
          : '0 10px 40px rgba(0, 0, 0, 0.06)',
        marginBottom: '32px',
        border: `1px solid ${isDark ? 'rgba(51, 65, 85, 0.5)' : 'rgba(226, 232, 240, 0.8)'}`
      }}>
        <form onSubmit={handleSearch}>
          <label style={{
            display: 'block',
            fontSize: '15px',
            fontWeight: '700',
            color: isDark ? '#f1f5f9' : '#0f172a',
            marginBottom: '14px',
            letterSpacing: '0.3px'
          }}>
            🔍 UPI ID / Phone Number
          </label>
          <div style={{
            display: 'flex',
            gap: '12px',
            alignItems: 'stretch'
          }}>
            <input
              type="text"
              value={upiId}
              onChange={(e) => setUpiId(e.target.value)}
              placeholder="example@okaxis or 9876543210"
              disabled={loading}
              style={{
                flex: 1,
                padding: '16px 20px',
                border: `2px solid ${isDark ? 'rgba(51, 65, 85, 0.8)' : '#e2e8f0'}`,
                borderRadius: '12px',
                fontSize: '16px',
                outline: 'none',
                backgroundColor: isDark ? 'rgba(15, 23, 42, 0.6)' : 'white',
                color: isDark ? '#f1f5f9' : '#0f172a',
                transition: 'all 0.3s ease',
                fontWeight: '500'
              }}
              onFocus={(e) => {
                e.target.style.borderColor = '#3b82f6';
                e.target.style.boxShadow = '0 0 0 4px rgba(59, 130, 246, 0.1)';
              }}
              onBlur={(e) => {
                e.target.style.borderColor = isDark ? 'rgba(51, 65, 85, 0.8)' : '#e2e8f0';
                e.target.style.boxShadow = 'none';
              }}
            />
            <button
              type="submit"
              disabled={loading}
              style={{
                padding: '16px 32px',
                background: loading 
                  ? 'linear-gradient(135deg, #94a3b8 0%, #64748b 100%)'
                  : 'linear-gradient(135deg, #3b82f6 0%, #2563eb 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: loading ? 'not-allowed' : 'pointer',
                transition: 'all 0.3s ease',
                display: 'flex',
                alignItems: 'center',
                gap: '10px',
                minWidth: '160px',
                justifyContent: 'center',
                boxShadow: loading
                  ? 'none'
                  : '0 4px 14px rgba(59, 130, 246, 0.4)',
                letterSpacing: '0.3px'
              }}
              onMouseOver={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(59, 130, 246, 0.5)';
                }
              }}
              onMouseOut={(e) => {
                if (!loading) {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 14px rgba(59, 130, 246, 0.4)';
                }
              }}
            >
              {loading ? (
                <>
                  <div className="spin" style={{
                    width: '18px',
                    height: '18px',
                    border: '3px solid rgba(255,255,255,0.3)',
                    borderTopColor: 'white',
                    borderRadius: '50%'
                  }} />
                  Checking...
                </>
              ) : (
                <>
                  <span>🔍</span>
                  Search
                </>
              )}
            </button>
          </div>
        </form>

        {error && (
          <div style={{
            marginTop: '20px',
            padding: '16px 20px',
            backgroundColor: isDark ? '#7f1d1d' : '#fee2e2',
            border: `1px solid ${isDark ? '#991b1b' : '#fecaca'}`,
            borderRadius: '8px',
            color: isDark ? '#fecaca' : '#991b1b',
            fontSize: '14px',
            fontWeight: '600'
          }}>
            ❌ {error}
          </div>
        )}
      </div>

      {loading && <Loader size="lg" text="Analyzing UPI ID with AI..." />}

      {result && !loading && (
        <div className="fade-in" style={{
          backgroundColor: isDark ? '#1e293b' : 'white',
          borderRadius: '16px',
          padding: '32px',
          boxShadow: '0 4px 6px rgba(0,0,0,0.1)',
          border: `3px solid ${shouldWarn ? '#ef4444' : '#22c55e'}`
        }}>
          <div style={{
            textAlign: 'center',
            paddingBottom: '32px',
            borderBottom: `2px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            marginBottom: '32px'
          }}>
            <div style={{
              fontSize: '48px',
              marginBottom: '16px'
            }}>
              {shouldWarn ? '⚠️' : '✅'}
            </div>
            <h2 style={{
              fontSize: '28px',
              fontWeight: '800',
              color: isDark ? '#f1f5f9' : '#111827',
              marginBottom: '12px'
            }}>
              Risk Assessment Complete
            </h2>
            <div style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '12px',
              marginTop: '16px'
            }}>
              <RiskBadge level={result.risk_level} score={result.risk_score} size="lg" />
            </div>
            <p style={{
              marginTop: '16px',
              fontSize: '18px',
              fontWeight: '600',
              color: shouldWarn ? '#ef4444' : '#10b981'
            }}>
              {riskText}
            </p>
          </div>

          {result.location_mismatch && (
            <LocationMismatchAlert
              distance={result.location_mismatch.distance}
              expectedLocation={result.location_mismatch.expected}
              currentLocation={result.location_mismatch.current}
            />
          )}

          <div style={{
            display: 'grid',
            gap: '24px'
          }}>
            <div style={{
              padding: '24px',
              backgroundColor: isDark ? '#0f172a' : '#f9fafb',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`
            }}>
              <div style={{
                fontSize: '12px',
                fontWeight: '700',
                color: isDark ? '#94a3b8' : '#6b7280',
                marginBottom: '8px',
                textTransform: 'uppercase',
                letterSpacing: '0.5px'
              }}>
                UPI ID / Phone
              </div>
              <div style={{
                fontSize: '20px',
                fontWeight: '700',
                color: isDark ? '#f1f5f9' : '#111827',
                wordBreak: 'break-all'
              }}>
                {result.upi_id}
              </div>
            </div>

            {result.user_name && (
              <div style={{
                padding: '24px',
                backgroundColor: isDark ? '#0f172a' : '#f9fafb',
                borderRadius: '12px',
                border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`
              }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: isDark ? '#94a3b8' : '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Registered Name
                </div>
                <div style={{
                  fontSize: '20px',
                  fontWeight: '700',
                  color: isDark ? '#f1f5f9' : '#111827'
                }}>
                  {result.user_name}
                </div>
              </div>
            )}

            <div style={{
              padding: '24px',
              backgroundColor: isDark ? '#0f172a' : '#f9fafb',
              borderRadius: '12px',
              border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`
            }}>
              <RiskProgress score={result.trust_score || 0} label="Trust Score" />
            </div>

            {result.fraud_report_count !== undefined && (
              <div style={{
                padding: '24px',
                backgroundColor: result.fraud_report_count > 0 ? (isDark ? '#7f1d1d' : '#fee2e2') : (isDark ? '#0f172a' : '#f9fafb'),
                borderRadius: '12px',
                border: `2px solid ${result.fraud_report_count > 0 ? '#ef4444' : (isDark ? '#334155' : '#e5e7eb')}`
              }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: result.fraud_report_count > 0 ? '#ef4444' : (isDark ? '#94a3b8' : '#6b7280'),
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Fraud Reports
                </div>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '800',
                  color: result.fraud_report_count > 0 ? '#ef4444' : (isDark ? '#f1f5f9' : '#111827'),
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  {result.fraud_report_count > 0 ? '⚠️' : '✅'}
                  {result.fraud_report_count}
                </div>
                {result.fraud_report_count > 0 && (
                  <p style={{
                    marginTop: '8px',
                    fontSize: '14px',
                    color: '#991b1b',
                    fontWeight: '600'
                  }}>
                    This recipient has been reported for suspicious activity
                  </p>
                )}
              </div>
            )}

            {result.transaction_count !== undefined && (
              <div style={{
                padding: '24px',
                backgroundColor: isDark ? '#0f172a' : '#f9fafb',
                borderRadius: '12px',
                border: `1px solid ${isDark ? '#334155' : '#e5e7eb'}`
              }}>
                <div style={{
                  fontSize: '12px',
                  fontWeight: '700',
                  color: isDark ? '#94a3b8' : '#6b7280',
                  marginBottom: '8px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  Total Transactions
                </div>
                <div style={{
                  fontSize: '32px',
                  fontWeight: '800',
                  color: isDark ? '#f1f5f9' : '#111827'
                }}>
                  {result.transaction_count}
                </div>
              </div>
            )}

            {result.token_required && (
              <div style={{
                padding: '24px',
                backgroundColor: isDark ? '#1e3a8a' : '#eff6ff',
                border: `2px solid ${isDark ? '#3b82f6' : '#3b82f6'}`,
                borderRadius: '12px'
              }}>
                <div style={{
                  fontSize: '16px',
                  fontWeight: '700',
                  color: isDark ? '#93c5fd' : '#1e40af',
                  marginBottom: '8px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '8px'
                }}>
                  <span>⏱️</span>
                  Delayed Settlement Required
                </div>
                <p style={{
                  fontSize: '14px',
                  color: isDark ? '#bfdbfe' : '#1e40af',
                  margin: 0,
                  lineHeight: '1.6'
                }}>
                  Due to risk level, this transaction will require a 5-minute confirmation window before settlement.
                </p>
              </div>
            )}

            {result.ai_recommendation && (
              <div style={{
                padding: '24px',
                backgroundColor: isDark ? '#0f172a' : '#f0f9ff',
                border: `2px solid ${isDark ? '#1e40af' : '#0ea5e9'}`,
                borderRadius: '12px'
              }}>
                <div style={{
                  fontSize: '14px',
                  fontWeight: '700',
                  color: isDark ? '#38bdf8' : '#0369a1',
                  marginBottom: '12px',
                  textTransform: 'uppercase',
                  letterSpacing: '0.5px'
                }}>
                  🤖 AI Recommendation
                </div>
                <p style={{
                  fontSize: '16px',
                  color: isDark ? '#bae6fd' : '#075985',
                  margin: 0,
                  lineHeight: '1.7',
                  fontWeight: '500'
                }}>
                  {result.ai_recommendation}
                </p>
              </div>
            )}

            {result.message && (
              <div style={{
                padding: '20px',
                backgroundColor: isDark ? '#1e3a8a' : '#fef3c7',
                border: `1px solid ${isDark ? '#3b82f6' : '#fbbf24'}`,
                borderRadius: '8px',
                fontSize: '14px',
                color: isDark ? '#93c5fd' : '#92400e'
              }}>
                ℹ️ {result.message}
              </div>
            )}
          </div>

          <div style={{
            marginTop: '32px',
            paddingTop: '24px',
            borderTop: `2px solid ${isDark ? '#334155' : '#e2e8f0'}`,
            display: 'flex',
            gap: '16px',
            justifyContent: 'center'
          }}>
            <button
              onClick={() => onNavigate('transaction-form', { recipientUpi: result.upi_id })}
              style={{
                padding: '14px 32px',
                backgroundColor: '#4f46e5',
                color: 'white',
                border: 'none',
                borderRadius: '10px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = '#4338ca'}
              onMouseOut={(e) => e.target.style.backgroundColor = '#4f46e5'}
            >
              Proceed to Transaction
            </button>
            <button
              onClick={() => setResult(null)}
              style={{
                padding: '14px 32px',
                backgroundColor: isDark ? '#334155' : '#e5e7eb',
                color: isDark ? '#f1f5f9' : '#374151',
                border: 'none',
                borderRadius: '10px',
                fontSize: '16px',
                fontWeight: '700',
                cursor: 'pointer',
                transition: 'background-color 0.2s'
              }}
              onMouseOver={(e) => e.target.style.backgroundColor = isDark ? '#475569' : '#d1d5db'}
              onMouseOut={(e) => e.target.style.backgroundColor = isDark ? '#334155' : '#e5e7eb'}
            >
              Search Again
            </button>
          </div>
        </div>
      )}

      {!result && !loading && (
        <div style={{
          textAlign: 'center',
          padding: '60px 20px',
          color: isDark ? '#94a3b8' : '#6b7280'
        }}>
          <div style={{ fontSize: '80px', marginBottom: '20px', opacity: 0.5 }}>🔍</div>
          <p style={{ fontSize: '16px', fontWeight: '600' }}>
            Enter a UPI ID above to see real-time risk analysis
          </p>
        </div>
      )}
    </div>
  );
}

export default SearchBeforePay;