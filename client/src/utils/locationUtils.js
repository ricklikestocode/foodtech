/**
 * Location and distance calculation utilities
 * Includes GPS, haversine distance calculation, and error handling
 */

/**
 * Calculate distance between two coordinates using Haversine formula
 * Returns distance in kilometers
 * @param {number} lat1 - Starting latitude
 * @param {number} lon1 - Starting longitude
 * @param {number} lat2 - Ending latitude
 * @param {number} lon2 - Ending longitude
 * @returns {number} Distance in kilometers
 */
export const calculateDistance = (lat1, lon1, lat2, lon2) => {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  const distance = R * c;
  return parseFloat(distance.toFixed(2));
};

/**
 * Sort restaurants by distance from user location
 * @param {Array} restaurants - Array of restaurant objects
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @returns {Array} Sorted restaurants (nearest first)
 */
export const sortByDistance = (restaurants, userLat, userLng) => {
  return [...restaurants].sort((a, b) => {
    const distA = calculateDistance(userLat, userLng, a.latitude, a.longitude);
    const distB = calculateDistance(userLat, userLng, b.latitude, b.longitude);
    return distA - distB;
  });
};

/**
 * Get restaurants within radius (km) from user location
 * @param {Array} restaurants - Array of restaurant objects
 * @param {number} userLat - User latitude
 * @param {number} userLng - User longitude
 * @param {number} radiusKm - Search radius in km (default: 5)
 * @returns {Array} Restaurants within radius with distance property
 */
export const getRestaurantsWithinRadius = (restaurants, userLat, userLng, radiusKm = 5) => {
  return restaurants.filter(r => {
    const distance = calculateDistance(userLat, userLng, r.latitude, r.longitude);
    return distance <= radiusKm;
  }).map(r => ({
    ...r,
    distance: calculateDistance(userLat, userLng, r.latitude, r.longitude)
  }));
};

/**
 * Get user's current position using Geolocation API
 * Includes proper error handling and timeout
 * @param {number} timeout - Timeout in ms (default: 10000)
 * @param {boolean} highAccuracy - Request high accuracy (default: false for speed)
 * @returns {Promise<{latitude, longitude}>} User position or error
 * @throws {Error} With detailed error message
 */
export const getCurrentLocation = (timeout = 10000, highAccuracy = false) => {
  return new Promise((resolve, reject) => {
    // Check if browser supports geolocation
    if (!navigator.geolocation) {
      reject(new Error(
        'Geolocation is not supported by your browser. Please enable location services.'
      ));
      return;
    }

    // Get user's position
    navigator.geolocation.getCurrentPosition(
      // Success callback
      (position) => {
        try {
          const coords = position.coords;
          
          // Validate coordinates
          if (!coords || coords.latitude === undefined || coords.longitude === undefined) {
            throw new Error('Invalid position data received');
          }

          resolve({
            latitude: coords.latitude,
            longitude: coords.longitude,
            accuracy: coords.accuracy,
            timestamp: position.timestamp
          });
        } catch (error) {
          reject(new Error(`Failed to parse location data: ${error.message}`));
        }
      },
      // Error callback
      (error) => {
        let errorMessage = 'Unable to get your location';
        
        switch (error.code) {
          case error.PERMISSION_DENIED:
            errorMessage = 'Location permission denied. Please enable location services in your browser settings.';
            break;
          case error.POSITION_UNAVAILABLE:
            errorMessage = 'Location information is unavailable right now. Please try again later.';
            break;
          case error.TIMEOUT:
            errorMessage = 'Location request timed out. Please try again.';
            break;
          default:
            errorMessage = `Location error: ${error.message}`;
        }
        
        reject(new Error(errorMessage));
      },
      // Options
      {
        timeout: timeout,
        enableHighAccuracy: highAccuracy,
        maximumAge: 0 // Don't use cached position
      }
    );
  });
};

/**
 * Watch user's position for real-time updates
 * Useful for ride-tracking, real-time delivery status
 * @param {Function} onSuccess - Callback when position updates
 * @param {Function} onError - Callback on geolocation error
 * @returns {number} Watch ID (use to stop watching: navigator.geolocation.clearWatch(id))
 */
export const watchUserLocation = (onSuccess, onError) => {
  if (!navigator.geolocation) {
    onError(new Error('Geolocation is not supported'));
    return null;
  }

  return navigator.geolocation.watchPosition(
    (position) => {
      const coords = position.coords;
      onSuccess({
        latitude: coords.latitude,
        longitude: coords.longitude,
        accuracy: coords.accuracy,
        timestamp: position.timestamp
      });
    },
    (error) => {
      let errorMessage = 'Failed to watch location';
      if (error.code === error.PERMISSION_DENIED) {
        errorMessage = 'Location permission denied';
      }
      onError(new Error(errorMessage));
    },
    {
      enableHighAccuracy: true,
      timeout: 15000,
      maximumAge: 10000
    }
  );
};

/**
 * Format distance for display
 * @param {number} km - Distance in kilometers
 * @returns {string} Formatted distance string
 */
export const formatDistance = (km) => {
  if (km < 1) {
    return `${(km * 1000).toFixed(0)}m`;
  }
  return `${km.toFixed(1)}km`;
};

/**
 * Search locations by name (simulated)
 */
export const searchLocations = (query, suggestionsList) => {
  if (!query) return [];
  const lowerQuery = query.toLowerCase();
  return suggestionsList.filter(loc => 
    loc.name.toLowerCase().includes(lowerQuery)
  );
};
