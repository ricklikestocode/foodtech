import React from 'react';

/**
 * MapView Component
 * Displays interactive map with restaurant markers
 * Currently a placeholder - ready for Leaflet integration
 */
const MapView = ({ center = { lat: 40.7128, lng: -74.0060 }, zoom = 12, markers = [] }) => {
  return (
    <div className="w-full h-80 bg-blue-50 rounded-lg border border-blue-200 flex items-center justify-center">
      <div className="text-center">
        <div className="text-4xl mb-2 font-bold text-blue-600">Map</div>
        <p className="text-blue-700 font-semibold">Map View</p>
        <p className="text-blue-600 text-sm">Leaflet integration ready</p>
        <p className="text-xs text-gray-500 mt-2">
          Center: {center.lat.toFixed(4)}, {center.lng.toFixed(4)}
        </p>
        {markers.length > 0 && (
          <p className="text-xs text-gray-500 mt-1">
            {markers.length} marker{markers.length !== 1 ? 's' : ''}
          </p>
        )}
      </div>
    </div>
  );
};

export default MapView;
