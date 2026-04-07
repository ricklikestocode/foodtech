import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { getCurrentLocation } from '../utils/locationUtils';
import { MapPin, Loader } from 'lucide-react';

const Location = () => {
  const navigate = useNavigate();
  const [, setUserLocation] = useLocalStorage('userLocation', null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [manualLocation, setManualLocation] = useState('');

  // Handle current location
  const handleCurrentLocation = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const location = await getCurrentLocation();
      setUserLocation({
        latitude: location.latitude,
        longitude: location.longitude,
        address: 'My Current Location',
        timestamp: new Date().toISOString()
      });
      setTimeout(() => navigate('/home'), 500);
    } catch (err) {
      setError('Unable to access your location. Please check permissions.');
      console.error('Geolocation error:', err);
    } finally {
      setLoading(false);
    }
  }, [setUserLocation, navigate]);

  // Handle manual location selection
  const handleManualLocation = useCallback(() => {
    if (manualLocation.trim()) {
      // For now, use default coordinates for manual locations
      // In production, you'd use a geocoding API
      setUserLocation({
        latitude: 40.7128,
        longitude: -74.0060,
        address: manualLocation,
        timestamp: new Date().toISOString()
      });
      setTimeout(() => navigate('/home'), 500);
    }
  }, [manualLocation, setUserLocation, navigate]);

  return (
    <div className="flex flex-col min-h-screen bg-white px-6 py-20 items-center justify-center max-w-md mx-auto w-full">
      <div className="w-24 h-24 bg-green-100 text-green-600 rounded-full flex items-center justify-center mb-8 shadow-sm">
        <MapPin size={48} />
      </div>
      
      <h1 className="text-3xl font-bold text-gray-800 mb-3 text-center">
        Where would you like to find food?
      </h1>
      
      <p className="text-gray-500 text-center mb-8">
        We'll use your location to show nearby restaurants
      </p>

      {error && (
        <div className="w-full bg-red-50 border border-red-200 text-red-700 px-4 py-3 rounded-lg mb-6 text-sm">
          {error}
        </div>
      )}

      <div className="flex flex-col gap-4 w-full">
        <button 
          onClick={handleCurrentLocation}
          disabled={loading}
          className="w-full bg-green-600 text-white py-4 rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-md text-lg flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
        >
          {loading ? (
            <>
              <Loader size={20} className="animate-spin" />
              Getting location...
            </>
          ) : (
            <>
              <MapPin size={20} />
              Use my current location
            </>
          )}
        </button>
        
        <div className="relative">
          <input
            type="text"
            placeholder="Enter location manually..."
            value={manualLocation}
            onChange={(e) => setManualLocation(e.target.value)}
            onKeyPress={(e) => e.key === 'Enter' && handleManualLocation()}
            className="w-full border-2 border-gray-300 text-gray-800 py-4 px-4 rounded-xl font-semibold focus:border-green-600 focus:outline-none transition-colors"
          />
        </div>
        
        <button 
          onClick={handleManualLocation}
          disabled={!manualLocation.trim()}
          className="w-full border-2 border-green-600 text-green-600 py-4 rounded-xl font-semibold hover:bg-green-50 transition-colors bg-transparent text-lg disabled:opacity-50 disabled:cursor-not-allowed"
        >
          Use this location
        </button>
      </div>

      <div className="mt-12 text-center">
        <button
          onClick={() => navigate('/')}
          className="text-gray-500 hover:text-gray-700 font-semibold transition-colors"
        >
          ← Back
        </button>
      </div>
    </div>
  );
};

export default Location;
