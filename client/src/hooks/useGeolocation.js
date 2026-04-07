import { useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from './useLocalStorage';

/**
 * HAVERSINE FORMULA - Calculate distance between two GPS coordinates
 * More accurate than simple lat/long difference
 * Returns distance in kilometers
 */
const calculateHaversineDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in kilometers
  const dLat = (lat2 - lat1) * (Math.PI / 180);
  const dLon = (lon2 - lon1) * (Math.PI / 180);
  
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * (Math.PI / 180)) * Math.cos(lat2 * (Math.PI / 180)) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c; // Distance in km
  
  return distance;
};

/**
 * useGeolocation Hook (Production-Ready)
 * 
 * Features:
 * - Real navigator.geolocation.getCurrentPosition()
 * - Haversine formula for accurate distance
 * - Proper permission handling
 * - Error fallback with manual location
 * - Location caching in localStorage
 * - Accuracy metrics
 * 
 * Usage:
 *   const { location, loading, error, requestLocation, setManualLocation } = useGeolocation();
 */
export const useGeolocation = () => {
  const [location, setLocation] = useLocalStorage('userLocation', null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [status, setStatus] = useState('idle'); // idle, requesting, success, error, denied

  /**
   * Reverse geocode coordinates to get address using Nominatim (free)
   */
  const getAddressFromCoordinates = useCallback(async (latitude, longitude) => {
    try {
      const response = await fetch(
        `https://nominatim.openstreetmap.org/reverse?format=json&lat=${latitude}&lon=${longitude}`
      );
      const data = await response.json();
      
      // Extract city, town, or address
      const address = data.address?.city 
        || data.address?.town 
        || data.address?.village
        || data.address?.county
        || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
      
      return address;
    } catch (err) {
      console.log('Geocoding failed, using coordinates');
      return `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`;
    }
  }, []);

  /**
   * Request location permission and get coordinates
   * Handles all permission states and errors gracefully
   */
  const requestLocation = useCallback(() => {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by this browser');
      setStatus('error');
      return;
    }

    setLoading(true);
    setStatus('requesting');
    setError(null);

    // Options for better accuracy
    const options = {
      timeout: 10000,        // 10 seconds
      enableHighAccuracy: true,  // Most accurate
      maximumAge: 0          // Don't use cached position
    };

    navigator.geolocation.getCurrentPosition(
      // SUCCESS callback
      async (position) => {
        try {
          const { latitude, longitude, accuracy } = position.coords;

          // Validate coordinates
          if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
            throw new Error('Invalid coordinates received');
          }

          // Get human-readable address
          const address = await getAddressFromCoordinates(latitude, longitude);

          const locationData = {
            latitude,
            longitude,
            address,
            timestamp: new Date().toISOString(),
            accuracy: Math.round(accuracy),
            source: 'gps' // Distinguish from manual entry
          };

          setLocation(locationData);
          setStatus('success');
          setError(null);
        } catch (err) {
          setError('Failed to process location data');
          setStatus('error');
        } finally {
          setLoading(false);
        }
      },
      
      // ERROR callback
      (err) => {
        let errorMessage = 'Unable to get your location';
        let newStatus = 'error';

        switch (err.code) {
          case 1: // PERMISSION_DENIED
            errorMessage = 'Location access denied. Please enable it in browser settings.';
            newStatus = 'denied';
            break;
          
          case 2: // POSITION_UNAVAILABLE
            errorMessage = 'Location information is unavailable. Please try again.';
            break;
          
          case 3: // TIMEOUT
            errorMessage = 'Location request timed out. Please try again.';
            break;
          
          default:
            errorMessage = 'An unknown location error occurred';
        }

        setError(errorMessage);
        setStatus(newStatus);
        setLoading(false);
      },
      
      options
    );
  }, [setLocation, getAddressFromCoordinates]);

  /**
   * Manually set location (fallback)
   */
  const setManualLocation = useCallback((latitude, longitude, addressName = '') => {
    if (latitude < -90 || latitude > 90 || longitude < -180 || longitude > 180) {
      setError('Invalid coordinates');
      return;
    }

    const locationData = {
      latitude,
      longitude,
      address: addressName || `${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
      timestamp: new Date().toISOString(),
      accuracy: null,
      source: 'manual'
    };

    setLocation(locationData);
    setStatus('success');
    setError(null);
  }, [setLocation]);

  /**
   * Clear location and start fresh
   */
  const clearLocation = useCallback(() => {
    setLocation(null);
    setStatus('idle');
    setError(null);
  }, [setLocation]);

  /**
   * Calculate distance to a specific coordinate using Haversine
   */
  const getDistanceTo = useCallback((lat, lon) => {
    if (!location?.latitude || !location?.longitude) return null;
    
    return calculateHaversineDistance(
      location.latitude,
      location.longitude,
      lat,
      lon
    );
  }, [location]);

  return {
    location,
    loading,
    error,
    status,
    requestLocation,
    setManualLocation,
    clearLocation,
    getDistanceTo,
    calculateHaversineDistance, // Export for use elsewhere
    isLocationReady: location?.latitude !== undefined && location?.longitude !== undefined
  };
};


export default useGeolocation;
