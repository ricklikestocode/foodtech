import React, { useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronRight, Search, Filter, Grid, List, TrendingUp, Star, MapPin, AlertCircle } from 'lucide-react';
import CategoryTabs from '../components/CategoryTabs';
import FoodCard from '../components/FoodCard';
import BottomNav from '../components/BottomNav';
import FilterModal from '../components/FilterModal';
import SectionHeader from '../components/SectionHeader';
import SearchBar from '../components/SearchBar';
import { SkeletonGrid, SkeletonHorizontal, SkeletonListView } from '../components/SkeletonCard';
import { FavoritesContext } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { useDebounce } from '../hooks/useCustom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { useGeolocation } from '../hooks/useGeolocation';
import { MOCK_RESTAURANTS, FOOD_CATEGORIES } from '../data/mockData';
import {
  applyMultipleFilters,
  sortRestaurants,
  getSearchSuggestions
} from '../utils/searchUtils';
import { sortByDistance, formatDistance } from '../utils/locationUtils';

/**
 * Home Page - Premium Edition
 * Main browsing page with modern design, GPS integration, and smooth animations
 * Features:
 * - Real-time GPS location tracking
 * - Advanced search with suggestions
 * - Multi-filter and sorting
 * - Glassmorphism effects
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
  const { location: userLocation, loading: locationLoading, error: locationError, status: locationStatus } = useGeolocation();

  // UI State
  const [activeTab, setActiveTab] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('trending');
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

  // Simulate data loading effect
  useEffect(() => {
    setIsLoadingRestaurants(true);
    const timer = setTimeout(() => {
      setIsLoadingRestaurants(false);
    }, 300);
    return () => clearTimeout(timer);
  }, [activeTab, sortBy, viewMode]);

  // Get search suggestions
  const searchSuggestions = useMemo(() => {
    return getSearchSuggestions(MOCK_RESTAURANTS, debouncedSearch).slice(0, 4);
  }, [debouncedSearch]);

  // Process restaurants with all filters and location data
  const processedRestaurants = useMemo(() => {
    let results = MOCK_RESTAURANTS;

    // Apply search
    if (debouncedSearch) {
      results = results.filter(r =>
        r.name.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        r.category.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
        r.description.toLowerCase().includes(debouncedSearch.toLowerCase())
      );
    }

    // Apply category filter
    if (activeTab !== 'All') {
      results = results.filter(r => r.category === activeTab);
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

    // Apply sorting
    results = sortRestaurants(results, sortBy);

    return results;
  }, [debouncedSearch, activeTab, filters, userLocation, sortBy]);

  // Get recommendations based on favorites
  const recommendations = useMemo(() => {
    if (favorites.length === 0) return [];
    const favoriteCategories = new Set(favorites.map(f => f.category));
    return MOCK_RESTAURANTS
      .filter(item =>
        favoriteCategories.has(item.category) && !favorites.some(f => f.id === item.id)
      )
      .slice(0, 6);
  }, [favorites]);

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
      className={`min-h-screen pb-24 max-w-md mx-auto relative w-full ${
        isDarkMode ? 'bg-gray-900' : 'bg-gradient-to-b from-gray-50 to-white'
      }`}
    >
      {/* Header Section */}
      <motion.div
        className={`sticky top-0 z-20 ${
          isDarkMode
            ? 'bg-gradient-to-b from-gray-800/95 to-gray-700/90'
            : 'bg-gradient-to-b from-green-50/95 to-white/90'
        } backdrop-blur-md border-b ${isDarkMode ? 'border-gray-700/30' : 'border-green-100/20'}`}
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.3 }}
      >
        <div className="px-4 py-4 space-y-4">
          {/* Welcome Section */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible">
            <motion.h1
              className={`text-3xl font-black ${
                isDarkMode ? 'text-white' : 'bg-gradient-to-r from-green-600 to-emerald-600 bg-clip-text text-transparent'
              }`}
              initial={{ opacity: 0, y: -10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.1 }}
            >
              Discover
            </motion.h1>
            <motion.p
              className={`text-sm font-medium mt-1 ${
                isDarkMode ? 'text-gray-400' : 'text-gray-600'
              }`}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ delay: 0.15 }}
            >
              {locationLoading ? (
                <span className="flex items-center gap-1">
                  Getting your location...
                </span>
              ) : locationError ? (
                <span className="flex items-center gap-1 text-amber-600">
                  <AlertCircle size={14} /> {locationError}
                </span>
              ) : (
                userLocation?.address || 'Browse local restaurants'
              )}
            </motion.p>
          </motion.div>

          {/* Search Bar */}
          <motion.div variants={itemVariants} initial="hidden" animate="visible" transition={{ delay: 0.2 }}>
            <SearchBar
              value={searchQuery}
              onChange={handleSearchChange}
              onFocus={() => setShowSearchSuggestions(true)}
              onBlur={() => setTimeout(() => setShowSearchSuggestions(false), 150)}
              placeholder="Search restaurants or cuisines..."
              suggestions={searchSuggestions}
              onSuggestionClick={handleSuggestionClick}
              showSuggestions={showSearchSuggestions}
              isDarkMode={isDarkMode}
            />
          </motion.div>

          {/* Filter & View Toggle */}
          <motion.div
            className="flex gap-2"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.25 }}
          >
            <motion.button
              onClick={() => setIsFilterOpen(true)}
              className={`flex-1 flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl font-semibold transition-all ${
                isDarkMode
                  ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                  : 'bg-white text-gray-700 hover:shadow-md border border-gray-200'
              }`}
              whileHover={{ scale: 1.02 }}
              whileTap={{ scale: 0.98 }}
            >
              <Filter size={18} />
              Filters
            </motion.button>

            <motion.div
              className={`flex gap-1 border rounded-xl p-1 ${
                isDarkMode ? 'bg-gray-700/50 border-gray-600/50' : 'bg-white border-gray-200'
              }`}
            >
              {[
                { value: 'grid', icon: Grid },
                { value: 'list', icon: List }
              ].map(({ value, icon: Icon }) => (
                <motion.button
                  key={value}
                  onClick={() => setViewMode(value)}
                  className={`p-2 rounded-lg transition-colors ${
                    viewMode === value
                      ? isDarkMode
                        ? 'bg-green-600/80 text-white'
                        : 'bg-green-100 text-green-600'
                      : isDarkMode
                        ? 'text-gray-500 hover:text-gray-400'
                        : 'text-gray-600 hover:text-gray-800'
                  }`}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <Icon size={18} />
                </motion.button>
              ))}
            </motion.div>
          </motion.div>

          {/* Sort Options */}
          <motion.div
            className="flex gap-2 overflow-x-auto hide-scrollbar pb-1"
            variants={itemVariants}
            initial="hidden"
            animate="visible"
            transition={{ delay: 0.3 }}
          >
            {[
              { value: 'trending', label: 'Trending', icon: TrendingUp },
              { value: 'rating', label: 'Top Rated', icon: Star },
              { value: 'distance', label: 'Nearest', icon: MapPin }
            ].map(sort => (
              <motion.button
                key={sort.value}
                onClick={() => setSortBy(sort.value)}
                className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap flex items-center gap-2 transition-all flex-shrink-0 ${
                  sortBy === sort.value
                    ? isDarkMode
                      ? 'bg-green-600/90 text-white shadow-lg'
                      : 'bg-gradient-to-r from-green-600 to-emerald-600 text-white shadow-lg shadow-green-500/30'
                    : isDarkMode
                      ? 'bg-gray-700/50 text-gray-300 hover:bg-gray-600/50'
                      : 'bg-white text-gray-700 hover:shadow-md border border-gray-200'
                }`}
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
              >
                <sort.icon size={16} />
                {sort.label}
              </motion.button>
            ))}
          </motion.div>
        </div>
      </motion.div>

      {/* Main Content */}
      <motion.div className="px-4 py-6">
        {/* Recommendations Section */}
        <AnimatePresence>
          {favorites.length > 0 && recommendations.length > 0 && (
            <motion.div
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              className="mb-8"
            >
              <SectionHeader
                title="Recommended For You"
                actionText="See All"
                onActionClick={() => {}}
              />
              <div className="grid grid-cols-2 gap-3">
                {recommendations.slice(0, 4).map(restaurant => (
                  <FoodCard
                    key={restaurant.id}
                    restaurant={restaurant}
                    distance={restaurant.distance}
                    viewMode="grid"
                  />
                ))}
              </div>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Results Section */}
        <AnimatePresence mode="wait">
          {isLoadingRestaurants ? (
            <motion.div
              key="skeleton"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            >
              {viewMode === 'grid' ? (
                <SkeletonGrid count={4} isDarkMode={isDarkMode} />
              ) : (
                <SkeletonListView count={3} isDarkMode={isDarkMode} />
              )}
            </motion.div>
          ) : processedRestaurants.length > 0 ? (
            <motion.div
              key="results"
              variants={containerVariants}
              initial="hidden"
              animate="visible"
              exit={{ opacity: 0 }}
            >
              <motion.div
                className={`mb-4 text-sm font-semibold ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
              >
                {processedRestaurants.length} restaurant{processedRestaurants.length !== 1 ? 's' : ''} found
              </motion.div>

              <motion.div
                className={
                  viewMode === 'grid'
                    ? 'grid grid-cols-2 gap-3'
                    : 'space-y-3'
                }
                variants={containerVariants}
                initial="hidden"
                animate="visible"
              >
                {processedRestaurants.map((restaurant, idx) => (
                  <motion.div
                    key={restaurant.id}
                    variants={itemVariants}
                    transition={{ delay: idx * 0.05 }}
                  >
                    <FoodCard
                      restaurant={restaurant}
                      distance={restaurant.distance}
                      viewMode={viewMode}
                    />
                  </motion.div>
                ))}
              </motion.div>
            </motion.div>
          ) : (
            <motion.div
              key="empty"
              className="text-center py-16"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
            >
              <motion.div
                initial={{ scale: 0 }}
                animate={{ scale: 1 }}
                transition={{ type: 'spring', stiffness: 200 }}
              >
                <Search size={48} className={`mx-auto mb-4 ${isDarkMode ? 'text-gray-600' : 'text-gray-300'}`} />
              </motion.div>
              <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                No restaurants found
              </h3>
              <p className={`text-sm ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                Try adjusting your filters or search terms
              </p>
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
