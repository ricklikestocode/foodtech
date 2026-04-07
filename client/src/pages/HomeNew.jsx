import React, { useState, useContext, useMemo, useCallback, useEffect } from 'react';
import { ChevronRight, Search, Filter, Grid, List, TrendingUp, Star, MapPin } from 'lucide-react';
import CategoryTabs from '../components/CategoryTabs';
import FoodCard from '../components/FoodCard';
import BottomNav from '../components/BottomNav';
import FilterModal from '../components/FilterModal';
import SectionHeader from '../components/SectionHeader';
import { FavoritesContext } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';
import { useDebounce } from '../hooks/useCustom';
import { useLocalStorage } from '../hooks/useLocalStorage';
import { MOCK_RESTAURANTS, FOOD_CATEGORIES } from '../data/mockData';
import { 
  applyMultipleFilters, 
  sortRestaurants, 
  getSearchSuggestions 
} from '../utils/searchUtils';
import { sortByDistance, formatDistance } from '../utils/locationUtils';

/**
 * Home Page
 * Main browsing page with search, filters, and sorting
 * Features:
 * - Real-time search (300ms debounce)
 * - Advanced filtering (price, rating, category, diet)
 * - Sorting (rating, distance, price, trending)
 * - Search suggestions
 * - Distance display
 * - Favorites integration
 * - Dark mode support
 */
const Home = () => {
  const { favorites } = useContext(FavoritesContext);
  const { isDarkMode } = useTheme();
  const [userLocation] = useLocalStorage('userLocation', null);

  // UI State
  const [activeTab, setActiveTab] = useState('All');
  const [isFilterOpen, setIsFilterOpen] = useState(false);
  const [viewMode, setViewMode] = useState('grid'); // 'grid' or 'list'
  const [sortBy, setSortBy] = useState('trending'); // 'trending', 'rating', 'distance', 'price'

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

  // Get search suggestions
  const searchSuggestions = useMemo(() => {
    return getSearchSuggestions(MOCK_RESTAURANTS, debouncedSearch);
  }, [debouncedSearch]);

  // Apply combined filters + sorting + location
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
      search: null, // Already applied
      category: null // Already applied
    });

    // Calculate distances if user location available
    if (userLocation?.latitude && userLocation?.longitude) {
      results = results.map(r => ({
        ...r,
        distance: formatDistance(
          Math.hypot(
            userLocation.latitude - r.latitude,
            userLocation.longitude - r.longitude
          ) * 111 // Rough km conversion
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

  // Get featured/recommended section
  const recommendations = useMemo(() => {
    if (favorites.length === 0) return [];
    const favoriteCategories = new Set(favorites.map(f => f.category));
    return MOCK_RESTAURANTS
      .filter(item =>
        favoriteCategories.has(item.category) && !favorites.some(f => f.id === item.id)
      )
      .slice(0, 6);
  }, [favorites]);

  // Handle filter apply
  const handleApplyFilters = useCallback((newFilters) => {
    setFilters({
      ...filters,
      diet: newFilters.diet || 'All',
      minRating: newFilters.minRating || 0,
      maxPrice: newFilters.priceRange?.[1] || Infinity
    });
  }, [filters]);

  // Handle search suggestion click
  const handleSuggestionClick = (suggestion) => {
    setSearchQuery(suggestion);
    setShowSearchSuggestions(false);
  };

  return (
    <div
      className={`min-h-screen pb-24 max-w-md mx-auto relative w-full ${
        isDarkMode ? 'bg-gray-900' : 'bg-gray-50'
      }`}
    >
      {/* Header Section */}
      <div
        className={`${
          isDarkMode ? 'bg-gradient-to-b from-gray-800 to-gray-850' : 'bg-gradient-to-b from-green-50 to-white'
        } px-4 py-6 sticky top-0 z-20`}
      >
        {/* Welcome Text */}
        <div className="mb-4">
          <h1
            className={`text-2xl font-bold ${
              isDarkMode ? 'text-white' : 'text-gray-800'
            }`}
          >
            Discover
          </h1>
          <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            {userLocation?.address || 'Browse local restaurants'}
          </p>
        </div>

        {/* Search Bar */}
        <div className="relative mb-4">
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-full ${
              isDarkMode ? 'bg-gray-700' : 'bg-white'
            } border ${isDarkMode ? 'border-gray-600' : 'border-gray-200'}`}
          >
            <Search size={18} className={isDarkMode ? 'text-gray-400' : 'text-gray-400'} />
            <input
              type="text"
              placeholder="Search restaurants..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setShowSearchSuggestions(true);
              }}
              onFocus={() => setShowSearchSuggestions(true)}
              className={`flex-1 bg-transparent outline-none text-sm ${
                isDarkMode ? 'text-white placeholder-gray-500' : 'text-gray-800 placeholder-gray-400'
              }`}
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className={`text-lg ${isDarkMode ? 'text-gray-400' : 'text-gray-400'}`}
              >
                ✕
              </button>
            )}
          </div>

          {/* Search Suggestions */}
          {showSearchSuggestions && searchSuggestions.length > 0 && (
            <div
              className={`absolute top-full left-0 right-0 mt-2 rounded-lg shadow-lg border ${
                isDarkMode ? 'bg-gray-700 border-gray-600' : 'bg-white border-gray-200'
              } z-30`}
            >
              {searchSuggestions.map((suggestion, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSuggestionClick(suggestion)}
                  className={`w-full text-left px-4 py-2 hover:${
                    isDarkMode ? 'bg-gray-600' : 'bg-gray-100'
                  } ${idx > 0 ? `border-t ${isDarkMode ? 'border-gray-600' : 'border-gray-100'}` : ''}`}
                >
                  <Search size={16} className="inline mr-2" />
                  {suggestion}
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Filter & View Toggle */}
        <div className="flex gap-2">
          <button
            onClick={() => setIsFilterOpen(true)}
            className={`flex-1 flex items-center justify-center gap-2 px-4 py-2 rounded-lg font-semibold transition-colors ${
              isDarkMode
                ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
            }`}
          >
            <Filter size={18} />
            Filters
          </button>

          <div className="flex gap-2 border rounded-lg p-1 bg{isDarkMode ? 'bg-gray-700' : 'bg-white'}">
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'grid'
                  ? isDarkMode
                    ? 'bg-green-600 text-white'
                    : 'bg-green-100 text-green-600'
                  : isDarkMode
                    ? 'text-gray-400'
                    : 'text-gray-600'
              }`}
            >
              <Grid size={18} />
            </button>
            <button
              onClick={() => setViewMode('list')}
              className={`p-2 rounded transition-colors ${
                viewMode === 'list'
                  ? isDarkMode
                    ? 'bg-green-600 text-white'
                    : 'bg-green-100 text-green-600'
                  : isDarkMode
                    ? 'text-gray-400'
                    : 'text-gray-600'
              }`}
            >
              <List size={18} />
            </button>
          </div>
        </div>

        {/* Sort Options */}
        <div className="flex gap-2 overflow-x-auto pb-2 mt-4 hide-scrollbar">
          {[
            { value: 'trending', label: 'Trending', icon: TrendingUp },
            { value: 'rating', label: 'Highest Rated', icon: Star },
            { value: 'distance', label: 'Nearest', icon: MapPin },
            { value: 'price', label: 'Affordable', icon: null }
          ].map(sort => (
            <button
              key={sort.value}
              onClick={() => setSortBy(sort.value)}
              className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap flex items-center gap-1 transition-all ${
                sortBy === sort.value
                  ? 'bg-green-600 text-white'
                  : isDarkMode
                    ? 'bg-gray-700 text-gray-300 hover:bg-gray-600'
                    : 'bg-white text-gray-700 hover:bg-gray-100 border border-gray-200'
              }`}
            >
              {sort.icon && <sort.icon size={16} />}
              {sort.label}
            </button>
          ))}
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-6">
        {/* Recommendations Section (if favorites exist) */}
        {favorites.length > 0 && recommendations.length > 0 && (
          <>
            <SectionHeader
              title="Recommended For You"
              actionText="See All"
              onActionClick={() => {}}
            />
            <div className="grid grid-cols-2 gap-3 mb-8">
              {recommendations.slice(0, 4).map(restaurant => (
                <FoodCard key={restaurant.id} restaurant={restaurant} />
              ))}
            </div>
          </>
        )}

        {/* Main Results */}
        {processedRestaurants.length > 0 ? (
          <>
            <div className={`mb-4 ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
              Showing {processedRestaurants.length} restaurants
            </div>
            <div
              className={
                viewMode === 'grid'
                  ? 'grid grid-cols-2 gap-3'
                  : 'space-y-3'
              }
            >
              {processedRestaurants.map(restaurant => (
                <FoodCard
                  key={restaurant.id}
                  restaurant={restaurant}
                  viewMode={viewMode}
                />
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-16">
            <Search size={48} className="mx-auto mb-4 text-gray-400" />
            <h3 className={`text-lg font-semibold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
              No restaurants found
            </h3>
            <p className={isDarkMode ? 'text-gray-500' : 'text-gray-600'}>
              Try adjusting your filters or search terms
            </p>
          </div>
        )}
      </div>

      {/* Filter Modal */}
      <FilterModal
        isOpen={isFilterOpen}
        onClose={() => setIsFilterOpen(false)}
        onApply={handleApplyFilters}
      />

      {/* Bottom Navigation */}
      <BottomNav />
    </div>
  );
};

export default Home;
