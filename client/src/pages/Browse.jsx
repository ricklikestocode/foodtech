import React, { useState, useMemo, useEffect, useCallback } from 'react';
import BottomNav from '../components/BottomNav';
import FoodCard from '../components/FoodCard';
import EmptyState from '../components/EmptyState';
import FilterModal from '../components/FilterModal';
import { useDebounce } from '../hooks/useCustom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import {
  sortByDistance,
  formatDistance,
  searchLocations
} from '../utils/locationUtils';
import {
  MOCK_RESTAURANTS,
  filterRestaurants,
  SUGGESTED_LOCATIONS
} from '../data/mockData';

const Browse = () => {
  const [search, setSearch] = useState('');
  const [locationSearch, setLocationSearch] = useState('');
  const [showMap, setShowMap] = useState(false);
  const [showFilters, setShowFilters] = useState(false);
  const [filters, setFilters] = useState({
    category: 'All',
    diet: 'All',
    minRating: 0,
    maxPrice: Infinity
  });
  
  const debouncedSearch = useDebounce(search, 300);
  const debouncedLocationSearch = useDebounce(locationSearch, 300);
  const [userLocation] = useLocalStorage('userLocation', null);
  
  // Get location suggestions
  const locationSuggestions = useMemo(() => {
    if (!debouncedLocationSearch) return [];
    return searchLocations(debouncedLocationSearch, SUGGESTED_LOCATIONS);
  }, [debouncedLocationSearch]);

  // Smart filtering pipeline: search + filters + distance
  const filteredAndSortedRestaurants = useMemo(() => {
    let results = filterRestaurants(MOCK_RESTAURANTS, {
      search: debouncedSearch,
      category: filters.category,
      diet: filters.diet,
      minRating: filters.minRating,
      maxPrice: filters.maxPrice
    });

    // Sort by distance if user location available
    if (userLocation) {
      results = sortByDistance(
        results,
        userLocation.latitude,
        userLocation.longitude
      ).map(r => ({
        ...r,
        distance: formatDistance(
          Math.hypot(
            userLocation.latitude - r.latitude,
            userLocation.longitude - r.longitude
          ) * 111 // Rough km conversion
        )
      }));
    }

    return results;
  }, [debouncedSearch, filters, userLocation]);

  const handleApplyFilters = useCallback((newFilters) => {
    setFilters({
      category: newFilters.foodType || 'All',
      diet: newFilters.diet || 'All',
      minRating: newFilters.minRating || 0,
      maxPrice: newFilters.priceRange?.[1] || Infinity
    });
  }, []);

  const stickyHeaderStyle = { top: 'var(--app-navbar-height, 72px)' };

  return (
    <div className="min-h-screen bg-gray-50 md:pb-8 max-w-md md:max-w-full mx-auto relative w-full flex md:flex-row flex-col">

      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 w-full flex flex-col">
        {/* Top Search Bar */}
        <div className="bg-white px-4 md:px-8 py-3 shadow-sm sticky z-[500] isolate" style={stickyHeaderStyle}>
        <div className="flex gap-2 mb-2 flex-col md:flex-row">
          <div className="flex-1 relative">
            <svg className="w-5 h-5 absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
            <input 
              type="text" 
              placeholder="Search restaurants..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-full bg-gray-100 rounded-full py-2.5 pl-10 pr-4 outline-none focus:ring-2 focus:ring-green-500 transition-all font-medium text-gray-700 text-sm"
            />
            {search && (
              <button
                onClick={() => setSearch('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              >
                ✕
              </button>
            )}
          </div>
          <button
            onClick={() => setShowFilters(true)}
            className="bg-green-600 text-white px-4 py-2.5 rounded-full hover:bg-green-700 transition-colors font-semibold text-sm flex items-center gap-2 justify-center md:justify-start"
          >
            🔧 Filters
          </button>
        </div>

        {/* Location Search */}
        {userLocation && (
          <div className="text-xs text-gray-500 px-3 py-1.5">
            {userLocation.address}
          </div>
        )}
      </div>

      {/* Map Section */}
      {showMap && userLocation && (
        <div className="h-56 bg-blue-50 relative w-full flex-shrink-0 overflow-hidden border-b border-gray-200">
          <div className="absolute inset-0 bg-gradient-to-br from-blue-100 to-blue-50"></div>
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="text-center">
              <p className="text-blue-700 font-semibold">Map View</p>
              <p className="text-blue-600 text-sm">Leaflet integration ready</p>
            </div>
          </div>
        </div>
      )}

      {/* Toggle Map Button */}
      {userLocation && (
        <div className="bg-white px-4 py-2 border-b border-gray-100 flex gap-2">
          <button
            onClick={() => setShowMap(!showMap)}
            className={`flex-1 py-2 rounded-lg font-semibold text-sm transition-colors ${
              showMap
                ? 'bg-green-600 text-white'
                : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
            }`}
          >
            {showMap ? 'Map' : 'List'}
          </button>
        </div>
      )}

      {/* Location Search Box (Optional) */}
      {false && (
        <div className="bg-white px-4 py-2 border-b border-gray-100">
          <input
            type="text"
            placeholder="Search location..."
            value={locationSearch}
            onChange={(e) => setLocationSearch(e.target.value)}
            className="w-full bg-gray-100 rounded-lg py-2 px-3 text-sm outline-none focus:ring-2 focus:ring-green-500"
          />
          {locationSuggestions.length > 0 && (
            <div className="mt-2 bg-white border border-gray-200 rounded-lg overflow-hidden">
              {locationSuggestions.map((loc, idx) => (
                <button
                  key={idx}
                  className="w-full text-left px-3 py-2 hover:bg-gray-50 border-b border-gray-100 last:border-0 text-sm"
                >
                  {loc.name}
                </button>
              ))}
            </div>
          )}
        </div>
      )}

      {/* List Section */}
      <div className="flex-1 px-3 md:px-8 py-4 md:py-8 relative z-0 bg-gray-50">
        <h2 className="text-lg md:text-3xl font-bold text-gray-800 mb-4 md:mb-8 px-1">
          {search ? `Results for "${search}"` : 'Nearby restaurants'}
          {filteredAndSortedRestaurants.length > 0 && (
            <span className="text-gray-500 font-normal text-sm ml-2">
              ({filteredAndSortedRestaurants.length})
            </span>
          )}
        </h2>
        
        {filteredAndSortedRestaurants.length > 0 ? (
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3 md:gap-6">
            {filteredAndSortedRestaurants.map(restaurant => (
              <div key={restaurant.id} className="flex justify-center">
                <FoodCard
                  restaurant={restaurant}
                  distance={restaurant.distance}
                />
              </div>
            ))}
          </div>
        ) : (
          <EmptyState
            icon="🔍"
            title="No restaurants found"
            description={search
              ? `No results for "${search}". Try a different search.`
              : 'Adjust your filters to see more options.'
            }
          />
        )}
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={showFilters}
        onClose={() => setShowFilters(false)}
        onApply={handleApplyFilters}
      />
      </div>
    </div>
  );
};

export default Browse;
