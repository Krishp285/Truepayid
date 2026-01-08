import React from 'react';

function LocationMismatchAlert({ distance, expectedLocation, currentLocation }) {
  if (!distance) return null;

  return (
    <div style={{
      padding: '20px',
      backgroundColor: '#fef2f2',
      border: '2px solid #fecaca',
      borderRadius: '12px',
      marginBottom: '20px'
    }}>
      <div style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: '12px'
      }}>
        <span style={{ fontSize: '32px' }}>📍</span>
        <div style={{ flex: 1 }}>
          <h4 style={{
            fontSize: '16px',
            fontWeight: '700',
            color: '#991b1b',
            marginBottom: '8px'
          }}>
            ⚠️ Location Mismatch Detected
          </h4>
          <p style={{
            fontSize: '14px',
            color: '#7f1d1d',
            marginBottom: '12px',
            lineHeight: '1.6'
          }}>
            The transaction location is approximately <strong>{distance} km</strong> away from your current location. 
            This could indicate fraudulent activity.
          </p>
          {expectedLocation && (
            <div style={{
              padding: '12px',
              backgroundColor: 'rgba(255,255,255,0.5)',
              borderRadius: '6px',
              fontSize: '13px',
              color: '#7f1d1d'
            }}>
              <div><strong>Expected:</strong> {expectedLocation}</div>
              {currentLocation && (
                <div style={{ marginTop: '4px' }}>
                  <strong>Your Location:</strong> {currentLocation}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default LocationMismatchAlert;
