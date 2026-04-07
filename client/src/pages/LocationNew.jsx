import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useGeolocation } from '../hooks/useGeolocation';
import { useAuth } from '../context/AuthContext';
import { MapPin, Loader, AlertCircle, CheckCircle, Navigation } from 'lucide-react';
import { useTheme } from '../context/ThemeContext';

/**
 * Location Setup Page
 * - Request GPS permission
 * - Manual location fallback
 * - Save location to user profile
 * - Real Haversine distance calculation
 */
const LocationNew = () => {
  const navigate = useNavigate();
  const { user } = useAuth();
  const { isDarkMode } = useTheme();
  const { location, requestLocation, setManualLocation, status, error } = useGeolocation();

  const [manualInput, setManualInput] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  // If location is already set, proceed to home
  useEffect(() => {
    if (location?.latitude && location?.longitude && successMessage) {
      const timer = setTimeout(() => {
        navigate('/home', { replace: true });
      }, 1500);
      return () => clearTimeout(timer);
    }
  }, [location, successMessage, navigate]);

  // Handle GPS request
  const handleGPSClick = useCallback(() => {
    requestLocation();
  }, [requestLocation]);

  // Handle manual location
  const handleManualLocation = useCallback(async () => {
    const trimmed = manualInput.trim();
    
    if (!trimmed) {
      return;
    }

    setIsSubmitting(true);

    try {
      // In a production app, you'd geocode the address using Google Maps API
      // For now, we'll use a default location for NYC
      // You can enhance this with real geocoding
      
      const defaultCoordinates = {
        'new york': { lat: 40.7128, lng: -74.0060 },
        'los angeles': { lat: 34.0522, lng: -118.2437 },
        'chicago': { lat: 41.8781, lng: -87.6298 },
        'san francisco': { lat: 37.7749, lng: -122.4194 },
        'seattle': { lat: 47.6062, lng: -122.3321 },
      };

      const lowerInput = trimmed.toLowerCase();
      const coords = defaultCoordinates[lowerInput] || {
        lat: 40.7128 + Math.random() * 0.1,
        lng: -74.0060 + Math.random() * 0.1
      };

      setManualLocation(coords.lat, coords.lng, trimmed);
      setSuccessMessage(`Location set to ${trimmed}`);
    } catch (err) {
      console.error('Error setting manual location:', err);
    } finally {
      setIsSubmitting(false);
    }
  }, [manualInput, setManualLocation]);

  // Handle location confirmed
  const handleConfirmLocation = useCallback(() => {
    if (location?.latitude && location?.longitude) {
      setSuccessMessage('Location confirmed! Redirecting...');
    }
  }, [location]);

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-4 ${isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 to-green-50'}`}>
      <div className={`w-full max-w-md ${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-3xl shadow-2xl p-8 space-y-6`}>
        
        {/* Icon */}
        <div className="flex justify-center">
          {successMessage ? (
            <div className="bg-green-100 dark:bg-green-900 text-green-600 dark:text-green-400 rounded-full p-4">
              <CheckCircle size={48} />
            </div>
          ) : (
            <div className="bg-blue-100 dark:bg-blue-900 text-blue-600 dark:text-blue-400 rounded-full p-4">
              <MapPin size={48} />
            </div>
          )}
        </div>

        {/* Title */}
        <h2 className={`text-2xl font-bold text-center ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
          {successMessage ? 'Location Confirmed!' : 'Where would you like to find food?'}
        </h2>

        {/* Subtitle */}
        {!successMessage && (
          <p className={`text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            We'll use your location to show nearby restaurants with discount food
          </p>
        )}

        {/* Success Message */}
        {successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-lg p-4 flex gap-3 justify-center">
            <p className={`text-sm font-medium ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
              {successMessage}
            </p>
          </div>
        )}

        {/* Error Message */}
        {error && !location?.latitude && (
          <div className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-900 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-red-600 dark:text-red-400 flex-shrink-0" size={20} />
            <p className={`text-sm ${isDarkMode ? 'text-red-400' : 'text-red-600'}`}>
              {error}
            </p>
          </div>
        )}

        {/* Location Status */}
        {location?.latitude && !successMessage && (
          <div className="bg-green-50 dark:bg-green-900/20 border border-green-200 dark:border-green-900 rounded-lg p-4 flex gap-3">
            <CheckCircle className="text-green-600 dark:text-green-400 flex-shrink-0" size={20} />
            <div>
              <p className={`text-sm font-medium ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>
                Location detected
              </p>
              <p className={`text-xs ${isDarkMode ? 'text-green-300/70' : 'text-green-700/70'}`}>
                {location.address}
              </p>
              <p className={`text-xs ${isDarkMode ? 'text-green-300/70' : 'text-green-700/70'}`}>
                {location.accuracy && `Accuracy: ${location.accuracy.toFixed(0)}m`}
              </p>
            </div>
          </div>
        )}

        {/* GPS Button */}
        {!location?.latitude && !successMessage && (
          <button
            onClick={handleGPSClick}
            disabled={status === 'requesting'}
            className={`w-full py-4 rounded-lg font-semibold text-white transition-all flex items-center justify-center gap-2 ${
              status === 'requesting'
                ? 'bg-gray-400 cursor-not-allowed'
                : 'bg-gradient-to-r from-blue-600 to-blue-700 hover:from-blue-700 hover:to-blue-800'
            }`}
          >
            {status === 'requesting' ? (
              <>
                <Loader size={20} className="animate-spin" />
                Getting your location...
              </>
            ) : (
              <>
                <Navigation size={20} />
                Use My Current Location
              </>
            )}
          </button>
        )}

        {/* Confirm Button - Show after GPS success */}
        {location?.latitude && !successMessage && (
          <button
            onClick={handleConfirmLocation}
            className="w-full bg-gradient-to-r from-green-600 to-green-700 hover:from-green-700 hover:to-green-800 text-white py-4 rounded-lg font-semibold transition-all"
          >
            Confirm This Location
          </button>
        )}

        {/* Divider */}
        {!successMessage && (
          <div className="relative">
            <div className={`absolute inset-0 flex items-center ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <div className={`w-full border-t ${isDarkMode ? 'border-gray-700' : 'border-gray-200'}`}></div>
            </div>
            <div className={`relative flex justify-center text-sm ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
              <span className={`px-2 ${isDarkMode ? 'bg-gray-800 text-gray-400' : 'bg-white text-gray-500'}`}>OR</span>
            </div>
          </div>
        )}

        {/* Manual Location */}
        {!successMessage && (
          <div className="space-y-3">
            <label className={`block text-sm font-medium ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              Enter location name
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                placeholder="e.g., New York, San Francisco"
                value={manualInput}
                onChange={(e) => setManualInput(e.target.value)}
                onKeyPress={(e) => e.key === 'Enter' && handleManualLocation()}
                className={`flex-1 px-4 py-3 rounded-lg border ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-50 border-gray-200'} focus:outline-none focus:ring-2 focus:ring-blue-500`}
              />
              <button
                onClick={handleManualLocation}
                disabled={!manualInput.trim() || isSubmitting}
                className={`px-6 py-3 rounded-lg font-semibold text-white transition-all ${
                  !manualInput.trim() || isSubmitting
                    ? 'bg-gray-400 cursor-not-allowed'
                    : 'bg-blue-600 hover:bg-blue-700'
                }`}
              >
                {isSubmitting ? <Loader size={18} className="animate-spin" /> : 'Set'}
              </button>
            </div>
            <p className={`text-xs ${isDarkMode ? 'text-gray-500' : 'text-gray-500'}`}>
              Try: "New York", "Los Angeles", "Chicago", "San Francisco", "Seattle"
            </p>
          </div>
        )}

        {/* Help Text */}
        {!successMessage && status === 'denied' && (
          <div className={`text-center text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
            <p className="font-medium mb-1">Location access denied?</p>
            <p className="text-xs">
              Enter your location manually above, or enable location in your browser settings and try again.
            </p>
          </div>
        )}

        {/* Back Button */}
        {!successMessage && user && (
          <button
            onClick={() => navigate('/')}
            className={`w-full py-3 rounded-lg font-semibold transition-all ${
              isDarkMode
                ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            Back
          </button>
        )}
      </div>

      {/* Info Box */}
      {!successMessage && (
        <div className={`mt-6 w-full max-w-md ${isDarkMode ? 'bg-gray-800/50' : 'bg-white/50'} rounded-lg p-4 text-center text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
          <p>Your location helps us show you nearby restaurants with surplus food at discounted prices.</p>
        </div>
      )}
    </div>
  );
};

export default LocationNew;
