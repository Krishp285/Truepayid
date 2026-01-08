import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

function SearchUPI() {
  const { token } = useAuth();
  const [upiId, setUpiId] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [result, setResult] = useState(null);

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
      const data = await api.searchUPI(upiId, token);
      setResult(data);
    } catch (err) {
      setError(err.message || 'Failed to search UPI ID');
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

  const getTrustColor = (score) => {
    if (score >= 80) return '#10b981';
    if (score >= 60) return '#f59e0b';
    if (score >= 40) return '#f97316';
    return '#ef4444';
  };

  return (
    <div style={{
      minHeight: 'calc(100vh - 60px)',
      backgroundColor: '#f3f4f6',
      padding: '40px 20px'
    }}>
      <div style={{
        maxWidth: '800px',
        margin: '0 auto'
      }}>
        <h1 style={{
          fontSize: '32px',
          fontWeight: 'bold',
          marginBottom: '10px',
          color: '#111827'
        }}>
          Search UPI ID
        </h1>
        <p style={{
          fontSize: '16px',
          color: '#6b7280',
          marginBottom: '30px'
        }}>
          Enter a UPI ID to check its risk score and trust level
        </p>

        <div style={{
          backgroundColor: 'white',
          borderRadius: '12px',
          padding: '30px',
          boxShadow: '0 1px 3px rgba(0,0,0,0.1)',
          marginBottom: '30px'
        }}>
          <form onSubmit={handleSearch}>
            <label style={{
              display: 'block',
              fontSize: '14px',
              fontWeight: '600',
              color: '#374151',
              marginBottom: '8px'
            }}>
              UPI ID
            </label>
            <div style={{
              display: 'flex',
              gap: '10px'
            }}>
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="example@okaxis"
                style={{
                  flex: 1,
                  padding: '12px 16px',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '16px',
                  outline: 'none',
                  transition: 'border-color 0.2s'
                }}
                onFocus={(e) => e.target.style.borderColor = '#4f46e5'}
                onBlur={(e) => e.target.style.borderColor = '#e5e7eb'}
              />
              <button
                type="submit"
                disabled={loading}
                style={{
                  padding: '12px 30px',
                  backgroundColor: loading ? '#9ca3af' : '#4f46e5',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: loading ? 'not-allowed' : 'pointer',
                  transition: 'background-color 0.2s'
                }}
                onMouseOver={(e) => {
                  if (!loading) e.target.style.backgroundColor = '#4338ca';
                }}
                onMouseOut={(e) => {
                  if (!loading) e.target.style.backgroundColor = '#4f46e5';
                }}
              >
                {loading ? 'Searching...' : 'Search'}
              </button>
            </div>
          </form>

          {error && (
            <div style={{
              marginTop: '20px',
              padding: '12px 16px',
              backgroundColor: '#fee2e2',
              border: '1px solid #fecaca',
              borderRadius: '8px',
              color: '#991b1b',
              fontSize: '14px'
            }}>
              ❌ {error}
            </div>
          )}
        </div>

        {result && (
          <div style={{
            backgroundColor: 'white',
            borderRadius: '12px',
            padding: '30px',
            boxShadow: '0 1px 3px rgba(0,0,0,0.1)'
          }}>
            <h2 style={{
              fontSize: '24px',
              fontWeight: 'bold',
              marginBottom: '20px',
              color: '#111827'
            }}>
              Search Results
            </h2>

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
                  fontSize: '14px',
                  color: '#6b7280',
                  marginBottom: '5px'
                }}>
                  UPI ID
                </div>
                <div style={{
                  fontSize: '18px',
                  fontWeight: '600',
                  color: '#111827'
                }}>
                  {result.upi_id}
                </div>
              </div>

              {result.user_name && (
                <div style={{
                  padding: '20px',
                  backgroundColor: '#f9fafb',
                  borderRadius: '8px',
                  border: '1px solid #e5e7eb'
                }}>
                  <div style={{
                    fontSize: '14px',
                    color: '#6b7280',
                    marginBottom: '5px'
                  }}>
                    User Name
                  </div>
                  <div style={{
                    fontSize: '18px',
                    fontWeight: '600',
                    color: '#111827'
                  }}>
                    {result.user_name}
                  </div>
                </div>
              )}

              <div style={{
                padding: '20px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  marginBottom: '10px'
                }}>
                  Risk Level
                </div>
                <div style={{
                  display: 'inline-block',
                  padding: '8px 16px',
                  backgroundColor: getRiskColor(result.risk_level),
                  color: 'white',
                  borderRadius: '20px',
                  fontSize: '16px',
                  fontWeight: 'bold'
                }}>
                  {result.risk_level?.toUpperCase()} ({result.risk_score})
                </div>
              </div>

              <div style={{
                padding: '20px',
                backgroundColor: '#f9fafb',
                borderRadius: '8px',
                border: '1px solid #e5e7eb'
              }}>
                <div style={{
                  fontSize: '14px',
                  color: '#6b7280',
                  marginBottom: '10px'
                }}>
                  Trust Score
                </div>
                <div style={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: '15px'
                }}>
                  <div style={{
                    flex: 1,
                    height: '24px',
                    backgroundColor: '#e5e7eb',
                    borderRadius: '12px',
                    overflow: 'hidden'
                  }}>
                    <div style={{
                      height: '100%',
                      width: `${result.trust_score}%`,
                      backgroundColor: getTrustColor(result.trust_score),
                      transition: 'width 0.5s ease'
                    }} />
                  </div>
                  <div style={{
                    fontSize: '20px',
                    fontWeight: 'bold',
                    color: getTrustColor(result.trust_score),
                    minWidth: '50px',
                    textAlign: 'right'
                  }}>
                    {result.trust_score}
                  </div>
                </div>
              </div>

              {result.ai_recommendation && (
                <div style={{
                  padding: '20px',
                  backgroundColor: '#eff6ff',
                  borderRadius: '8px',
                  border: '1px solid #bfdbfe'
                }}>
                  <div style={{
                    fontSize: '14px',
                    fontWeight: '600',
                    color: '#1e40af',
                    marginBottom: '8px'
                  }}>
                    💡 AI Recommendation
                  </div>
                  <div style={{
                    fontSize: '14px',
                    color: '#1e40af'
                  }}>
                    {result.ai_recommendation}
                  </div>
                </div>
              )}

              {result.message && (
                <div style={{
                  padding: '20px',
                  backgroundColor: '#fef3c7',
                  borderRadius: '8px',
                  border: '1px solid #fbbf24'
                }}>
                  <div style={{
                    fontSize: '14px',
                    color: '#92400e'
                  }}>
                    ℹ️ {result.message}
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
                <strong>Note:</strong> This assessment is based on available data and AI analysis. Always exercise caution when making financial transactions.
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

export default SearchUPI;
