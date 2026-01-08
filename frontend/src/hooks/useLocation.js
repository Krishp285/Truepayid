import { useState, useEffect } from 'react';

export const useLocation = () => {
  const [userLocation, setUserLocation] = useState(null);
  const [locationError, setLocationError] = useState(null);
  const [loading, setLoading] = useState(false);

  const getCurrentLocation = () => {
    setLoading(true);
    setLocationError(null);

    if (!navigator.geolocation) {
      setLocationError('Geolocation is not supported by your browser');
      setLoading(false);
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setUserLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy
        });
        setLoading(false);
      },
      (error) => {
        setLocationError(error.message);
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 5000,
        maximumAge: 0
      }
    );
  };

  const checkLocationMismatch = (expectedLat, expectedLon, threshold = 50) => {
    if (!userLocation || !expectedLat || !expectedLon) {
      return { isMismatch: false, distance: null };
    }

    const R = 6371e3;
    const φ1 = (userLocation.latitude * Math.PI) / 180;
    const φ2 = (expectedLat * Math.PI) / 180;
    const Δφ = ((expectedLat - userLocation.latitude) * Math.PI) / 180;
    const Δλ = ((expectedLon - userLocation.longitude) * Math.PI) / 180;

    const a =
      Math.sin(Δφ / 2) * Math.sin(Δφ / 2) +
      Math.cos(φ1) * Math.cos(φ2) * Math.sin(Δλ / 2) * Math.sin(Δλ / 2);
    const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
    const distance = R * c;

    return {
      isMismatch: distance > threshold * 1000,
      distance: Math.round(distance / 1000)
    };
  };

  return {
    userLocation,
    locationError,
    loading,
    getCurrentLocation,
    checkLocationMismatch
  };
};
