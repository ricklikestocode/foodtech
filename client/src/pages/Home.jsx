import React, { useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Search, Filter, MapPin, Navigation, Menu, X } from 'lucide-react';
import FoodCard from '../components/FoodCard';
import BottomNav from '../components/BottomNav';
import FilterModal from '../components/FilterModal';
import SectionHeader from '../components/SectionHeader';
import SearchBar from '../components/SearchBar';
import { SkeletonHorizontal } from '../components/SkeletonCard';
import { FavoritesContext } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { useDebounce } from '../hooks/useCustom';
import { useGeolocation } from '../hooks/useGeolocation';
import { MOCK_RESTAURANTS } from '../data/mockData';
import {
  applyMultipleFilters,
  sortRestaurants,
  getSearchSuggestions
} from '../utils/searchUtils';
import { formatDistance } from '../utils/locationUtils';

/**
 * Home Page - Location-Based Discovery Edition
 * Main browsing page with location-focused design and organized sections
 * Features:
 * - Location header with current area
 * - Restaurants organized by collection time periods
 * - Horizontal scrollable sections for each period
 * - Real-time GPS location tracking
 * - Search with menu toggle
 * - Smooth Framer Motion animations
 * - Skeleton loading states
 * - Error handling
 * - Dark mode support
 * - Responsive design
 */
const Home = () => {
  // Contexts
  const { favorites } = useContext(FavoritesContext);
  const { isDarkMode } = useTheme();

  // Geolocation Hook
  const {
    location: userLocation,
    loading: locationLoading,
    requestLocation
  } = useGeolocation();

  // UI State
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [isLoadingRestaurants, setIsLoadingRestaurants] = useState(false);

  // Search State
  const [searchQuery, setSearchQuery] = useState('');
  const debouncedSearch = useDebounce(searchQuery, 300);
  const [showSearchSuggestions, setShowSearchSuggestions] = useState(false);

  // Filter State
  const [filters, setFilters] = useState({
    category: 'All',
    minRating: 0,
    diet: 'All',
    maxPrice: Infinity
  });

  const parseTimeToMinutes = useCallback((value) => {
    if (!value) return null;
    const match = String(value).trim().match(/^(\d{1,2})(?::(\d{2}))?\s*(AM|PM)$/i);
    if (!match) return null;

    const [, hourRaw, minuteRaw, meridiemRaw] = match;
    const meridiem = meridiemRaw.toUpperCase();
    let hour = Number(hourRaw);
    const minute = Number(minuteRaw || 0);

    if (hour === 12) {
      hour = meridiem === 'AM' ? 0 : 12;
    } else if (meridiem === 'PM') {
      hour += 12;
    }

    return hour * 60 + minute;
  }, []);

  const isRestaurantLive = useCallback((restaurant) => {
    if (!restaurant || (restaurant.quantityLeft ?? 0) <= 0) {
      return false;
    }

    if (!restaurant.time || typeof restaurant.time !== 'string') {
      return true;
    }

    const [startRaw, endRaw] = restaurant.time.split(/[-–]/).map((part) => part.trim());
    const startMinutes = parseTimeToMinutes(startRaw);
    const endMinutes = parseTimeToMinutes(endRaw);

    if (startMinutes === null || endMinutes === null) {
      return true;
    }

    const now = new Date();
    const currentMinutes = now.getHours() * 60 + now.getMinutes();

    if (endMinutes >= startMinutes) {
      return currentMinutes >= startMinutes && currentMinutes <= endMinutes;
    }

    return currentMinutes >= startMinutes || currentMinutes <= endMinutes;
  }, [parseTimeToMinutes]);

  const buildGpsDirectionUrl = useCallback((restaurant) => {
    if (!restaurant?.latitude || !restaurant?.longitude || !userLocation?.latitude || !userLocation?.longitude) {
      return null;
    }

    const origin = `${userLocation.latitude},${userLocation.longitude}`;
    const destination = `${restaurant.latitude},${restaurant.longitude}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(destination)}&travelmode=driving`;
  }, [userLocation]);

  // Simulate data loading effect
  useEffect(() => {
    setIsLoadingRestaurants(true);
    const timer = setTimeout(() => {
      setIsLoadingRestaurants(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  // Helper function to get collection time period
  const getTimePeriod = (restaurant) => {
    // If restaurant has specific time, check against current time
    if (restaurant.time?.start && restaurant.time?.end) {
      const now = new Date();
      const hours = now.getHours();
      
      // Breakfast: 6-11
      if (hours >= 6 && hours < 11) return 'Breakfast';
      // Lunch: 11-16
      if (hours >= 11 && hours < 16) return 'Lunch';
      // Afternoon: 16-17
      if (hours >= 16 && hours < 17) return 'Afternoon Snacks';
      // Dinner: 17-24
      if (hours >= 17 || hours < 6) return 'Dinner';
    }
    
    // Default based on current time
    const now = new Date();
    const hours = now.getHours();
    if (hours >= 6 && hours < 11) return 'Breakfast';
    if (hours >= 11 && hours < 16) return 'Lunch';
    if (hours >= 16 && hours < 17) return 'Afternoon Snacks';
    return 'Dinner';
  };

  // Get search suggestions
  const searchSuggestions = useMemo(() => {
    return getSearchSuggestions(MOCK_RESTAURANTS, debouncedSearch).slice(0, 4);
  }, [debouncedSearch]);

  // Process restaurants and group by collection time period
  const restaurantsByPeriod = useMemo(() => {
    let results = MOCK_RESTAURANTS;

    // Apply search
    if (debouncedSearch) {
      results = results.filter(r =>
        r.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        r.category.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        r.description.toLowerCase().includes(debouncedSearch.toLowerCase())
      );
    }

    // Apply other filters
    results = applyMultipleFilters(results, {
      ...filters,
      search: null,
      category: null
    });

    // Calculate distances if user location available
    if (userLocation?.latitude && userLocation?.longitude) {
      results = results.map(r => ({
        ...r,
        distance: formatDistance(
          Math.hypot(
            userLocation.latitude - r.latitude,
            userLocation.longitude - r.longitude
          ) * 111
        ),
        distanceNum: Math.hypot(
          userLocation.latitude - r.latitude,
          userLocation.longitude - r.longitude
        ) * 111
      }));
    }

    // Group by time period
    const grouped = {
      'Breakfast': [],
      'Lunch': [],
      'Afternoon Snacks': [],
      'Dinner': []
    };

    results.forEach(restaurant => {
      const period = getTimePeriod(restaurant);
      if (grouped[period]) {
        grouped[period].push(restaurant);
      }
    });

    // Sort within each group by trending/distance
    Object.keys(grouped).forEach(period => {
      grouped[period] = sortRestaurants(grouped[period], 'trending');
    });

    return grouped;
  }, [debouncedSearch, filters, userLocation]);

  const allVisibleRestaurants = useMemo(() => {
    return Object.values(restaurantsByPeriod).flat();
  }, [restaurantsByPeriod]);

  const liveRestaurants = useMemo(() => {
    const withDirections = allVisibleRestaurants
      .filter(isRestaurantLive)
      .map((restaurant) => ({
        ...restaurant,
        directionUrl: buildGpsDirectionUrl(restaurant)
      }))
      .filter((restaurant) => Boolean(restaurant.directionUrl));

    return withDirections.sort((a, b) => {
      if (typeof a.distanceNum === 'number' && typeof b.distanceNum === 'number') {
        return a.distanceNum - b.distanceNum;
      }
      return 0;
    });
  }, [allVisibleRestaurants, isRestaurantLive, buildGpsDirectionUrl]);

  // Handlers
  const handleApplyFilters = useCallback((newFilters) => {
    setFilters({
      ...filters,
      diet: newFilters.diet || 'All',
      minRating: newFilters.minRating || 0,
      maxPrice: newFilters.priceRange?.[1] || Infinity
    });
  }, [filters]);

  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    setShowSearchSuggestions(false);
  };

  const handleSearchChange = (e) => {
    setSearchQuery(e.target.value);
    setShowSearchSuggestions(true);
  };

  // Animation variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: { staggerChildren: 0.1 }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 10 },
    visible: { opacity: 1, y: 0 }
  };


  return (
    <div
      className={`min-h-screen pb-24 max-w-md mx-auto w-full px-0 relative ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50 to-white'
      }`}
    >
      {/* Location Header with Menu */}
      <motion.div
        className={`sticky top-0 z-30 ${
          isDarkMode ? 'bg-gray-900/95' : 'bg-white'
        } backdrop-blur-md border-b ${isDarkMode ? 'border-gray-800' : 'border-gray-200'} shadow-sm`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-4 py-3 flex items-center justify-between">
          {/* Location */}
          <motion.div
            className="flex items-center gap-2"
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <MapPin size={18} className={isDarkMode ? 'text-green-500' : 'text-green-600'} />
            <div className="flex flex-col">
              <p className={`text-xs font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                Current location
              </p>
              <p className={`text-sm font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                {locationLoading ? 'Getting location...' : (userLocation?.address || 'Unknown')}
              </p>
            </div>
            <ChevronRight size={18} className={isDarkMode ? 'text-gray-500' : 'text-gray-400'} />
          </motion.div>

          {/* Menu Button */}
          <motion.button
            onClick={() => setIsMenuOpen(!isMenuOpen)}
            className={`p-2 rounded-lg transition-colors ${
              isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'
            }`}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
          >
            {isMenuOpen ? (
              <X size={24} className={isDarkMode ? 'text-gray-400' : 'text-gray-700'} />
            ) : (
              <Menu size={24} className={isDarkMode ? 'text-gray-400' : 'text-gray-700'} />
            )}
          </motion.button>
        </div>

        {/* Menu Panel */}
        <AnimatePresence>
          {isMenuOpen && (
            <motion.div
              className={`border-t ${isDarkMode ? 'border-gray-800 bg-gray-800/50' : 'border-gray-200 bg-gray-50'} px-4 py-4`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
            >
              <div className="space-y-3">
                {/* Search */}
                <div>
                  <SearchBar
                    value={searchQuery}
                    onChange={handleSearchChange}
                    onFocus={() => setShowSearchSuggestions(true)}
                    onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 150)}
                    placeholder="Search restaurants..."
                    suggestions={searchSuggestions}
                    onSuggestionClick={handleSuggestionClick}
                    showSuggestions={showSearchSuggestions}
                    isDarkMode={isDarkMode}
                  />
                </div>

                {/* Filters */}
                <motion.button
                  onClick={() => {
                    setIsFilterOpen(true);
                    setIsMenuOpen(false);
                  }}
                  className={`w-full flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all ${
                    isDarkMode
                      ? 'bg-gray-700 text-gray-200 hover:bg-gray-600'
                      : 'bg-white text-gray-700 hover:shadow-md border border-gray-200'
                  }`}
                  whileHover={{ scale: 1.02 }}
                  whileTap={{ scale: 0.98 }}
                >
                  <Filter size={18} />
                  Filters
                </motion.button>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Main Content - Scheduled Sections */}
      <motion.div className="px-0 py-4">
        {/* GPS Section */}
        <section className="px-4 mb-6">
          <div className={`rounded-2xl p-4 border ${isDarkMode ? 'bg-gray-800/70 border-gray-700' : 'bg-blue-50 border-blue-100'}`}>
            <div className="flex items-center justify-between mb-3">
              <div>
                <h2 className={`text-base font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                  GPS Directions
                </h2>
                <p className={`text-xs ${isDarkMode ? 'text-gray-300' : 'text-blue-800'}`}>
                  Live restaurants with food available right now
                </p>
              </div>
              <Navigation size={18} className={isDarkMode ? 'text-blue-300' : 'text-blue-600'} />
            </div>

            {!userLocation?.latitude || !userLocation?.longitude ? (
              <div className={`rounded-xl p-3 text-sm ${isDarkMode ? 'bg-gray-900 text-gray-300' : 'bg-white text-gray-700'}`}>
                <p className="mb-2">Turn on GPS to view live directions.</p>
                <button
                  onClick={requestLocation}
                  className={`px-3 py-1.5 rounded-lg text-xs font-semibold ${isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'}`}
                >
                  Enable GPS
                </button>
              </div>
            ) : liveRestaurants.length > 0 ? (
              <div className="space-y-2">
                {liveRestaurants.slice(0, 5).map((restaurant) => (
                  <div
                    key={`gps-${restaurant.id}`}
                    className={`rounded-xl p-3 flex items-center justify-between gap-3 ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}
                  >
                    <div className="min-w-0">
                      <p className={`text-sm font-semibold truncate ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>
                        {restaurant.name}
                      </p>
                      <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                        Live now • {restaurant.distance || 'Nearby'}
                      </p>
                    </div>
                    <a
                      href={restaurant.directionUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 text-xs rounded-lg font-semibold bg-green-600 text-white whitespace-nowrap"
                    >
                      Directions
                    </a>
                  </div>
                ))}
              </div>
            ) : (
              <p className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                No live restaurants available for GPS directions right now.
              </p>
            )}
          </div>
        </section>

        <AnimatePresence mode="wait">
          {isLoadingRestaurants ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {[1, 2].map(i => (
                <div key={i} className="px-4">
                  <div className="h-6 bg-gray-300 rounded mb-3 w-1/3" />
                  <SkeletonHorizontal count={2} isDarkMode={isDarkMode} />
                </div>
              ))}
            </motion.div>
          ) : (
            <motion.div
              key="results"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="space-y-6"
            >
              {/* Breakfast Section */}
              {restaurantsByPeriod['Breakfast']?.length > 0 && (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="px-4">
                    <SectionHeader
                      title="Collect for breakfast"
                      actionText="See all"
                      onActionClick={() => {}}
                    />
                  </div>
                  <motion.div className="px-4 pb-2 space-y-3">
                    {restaurantsByPeriod['Breakfast'].slice(0, 6).map((restaurant, idx) => (
                      <motion.div
                        key={restaurant.id}
                        variants={itemVariants}
                        transition={{ delay: idx * 0.05 }}
                        className="w-full"
                      >
                        <FoodCard
                          restaurant={restaurant}
                          distance={restaurant.distance}
                          viewMode="list"
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Lunch Section */}
              {restaurantsByPeriod['Lunch']?.length > 0 && (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="px-4">
                    <SectionHeader
                      title="Collect for lunch"
                      actionText="See all"
                      onActionClick={() => {}}
                    />
                  </div>
                  <motion.div className="px-4 pb-2 space-y-3">
                    {restaurantsByPeriod['Lunch'].slice(0, 6).map((restaurant, idx) => (
                      <motion.div
                        key={restaurant.id}
                        variants={itemVariants}
                        transition={{ delay: idx * 0.05 }}
                        className="w-full"
                      >
                        <FoodCard
                          restaurant={restaurant}
                          distance={restaurant.distance}
                          viewMode="list"
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Afternoon Snacks Section */}
              {restaurantsByPeriod['Afternoon Snacks']?.length > 0 && (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="px-4">
                    <SectionHeader
                      title="Collect for afternoon snacks"
                      actionText="See all"
                      onActionClick={() => {}}
                    />
                  </div>
                  <motion.div className="px-4 pb-2 space-y-3">
                    {restaurantsByPeriod['Afternoon Snacks'].slice(0, 6).map((restaurant, idx) => (
                      <motion.div
                        key={restaurant.id}
                        variants={itemVariants}
                        transition={{ delay: idx * 0.05 }}
                        className="w-full"
                      >
                        <FoodCard
                          restaurant={restaurant}
                          distance={restaurant.distance}
                          viewMode="list"
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Dinner Section */}
              {restaurantsByPeriod['Dinner']?.length > 0 && (
                <motion.div
                  variants={containerVariants}
                  initial="hidden"
                  animate="visible"
                >
                  <div className="px-4">
                    <SectionHeader
                      title="Collect for dinner"
                      actionText="See all"
                      onActionClick={() => {}}
                    />
                  </div>
                  <motion.div className="px-4 pb-2 space-y-3">
                    {restaurantsByPeriod['Dinner'].slice(0, 6).map((restaurant, idx) => (
                      <motion.div
                        key={restaurant.id}
                        variants={itemVariants}
                        transition={{ delay: idx * 0.05 }}
                        className="w-full"
                      >
                        <FoodCard
                          restaurant={restaurant}
                          distance={restaurant.distance}
                          viewMode="list"
                        />
                      </motion.div>
                    ))}
                  </motion.div>
                </motion.div>
              )}

              {/* Empty State */}
              {Object.values(restaurantsByPeriod).every(arr => arr.length === 0) && (
                <motion.div
                  className="text-center py-16 px-4"
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0, y: -20 }}
                >
                  <Search size={48} className={`mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
                  <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    No restaurants found
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                    Try adjusting your filters or search terms
                  </p>
                </motion.div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={handleApplyFilters}
      />

      {/* Bottom Navigation */}
      <BottomNav />

      {/* Styles */}
      <style>{`
        .hide-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .hide-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }
      `}</style>
    </div>
  );
};

export default Home;
