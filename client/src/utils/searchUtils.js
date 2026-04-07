/**
 * Advanced Search and Filter Utilities
 * Provides comprehensive search and filtering capabilities
 */

/**
 * Perform advanced search on restaurants
 * Searches name, category, and description
 * @param {Array} restaurants - List of restaurants
 * @param {string} query - Search query
 * @returns {Array} Filtered restaurants
 */
export const advancedRestaurantSearch = (restaurants, query) => {
  if (!query || query.trim().length === 0) {
    return restaurants;
  }

  const lowerQuery = query.toLowerCase().trim();
  
  return restaurants.filter(restaurant => {
    const searchFields = [
      restaurant.name,
      restaurant.category,
      restaurant.description,
      restaurant.diet
    ].map(field => (field || '').toLowerCase());

    // Check if any field contains the query
    return searchFields.some(field => field.includes(lowerQuery));
  });
};

/**
 * Filter restaurants by rating
 * @param {Array} restaurants - List of restaurants
 * @param {number} minRating - Minimum rating (0-5)
 * @returns {Array} Filtered restaurants
 */
export const filterByRating = (restaurants, minRating = 0) => {
  if (minRating === 0) return restaurants;
  return restaurants.filter(r => (r.rating || 0) >= minRating);
};

/**
 * Filter restaurants by price range
 * @param {Array} restaurants - List of restaurants
 * @param {number} minPrice - Minimum price
 * @param {number} maxPrice - Maximum price (Infinity for no max)
 * @returns {Array} Filtered restaurants
 */
export const filterByPrice = (restaurants, minPrice = 0, maxPrice = Infinity) => {
  return restaurants.filter(r => {
    const price = r.priceNum || 0;
    return price >= minPrice && price <= maxPrice;
  });
};

/**
 * Filter restaurants by category
 * @param {Array} restaurants - List of restaurants
 * @param {string} category - Category name ('All' returns all)
 * @returns {Array} Filtered restaurants
 */
export const filterByCategory = (restaurants, category = 'All') => {
  if (category === 'All' || !category) return restaurants;
  return restaurants.filter(r => (r.category || '').toLowerCase() === category.toLowerCase());
};

/**
 * Filter restaurants by dietary preference
 * @param {Array} restaurants - List of restaurants
 * @param {string} diet - 'Vegetarian', 'Vegan', etc. ('All' returns all)
 * @returns {Array} Filtered restaurants
 */
export const filterByDiet = (restaurants, diet = 'All') => {
  if (diet === 'All' || !diet) return restaurants;
  
  const lowerDiet = diet.toLowerCase();
  
  return restaurants.filter(r => {
    const restaurantDiet = (r.diet || '').toLowerCase();
    
    // Vegetarian includes both Vegetarian and Vegan
    if (lowerDiet === 'vegetarian') {
      return ['vegetarian', 'vegan'].includes(restaurantDiet);
    }
    
    return restaurantDiet === lowerDiet;
  });
};

/**
 * Filter restaurants by distance
 * @param {Array} restaurants - List of restaurants (must have distance property)
 * @param {number} maxDistanceKm - Maximum distance in km
 * @returns {Array} Filtered restaurants
 */
export const filterByDistance = (restaurants, maxDistanceKm = 15) => {
  return restaurants.filter(r => {
    const distance = r.distance || r.distanceKm || 0;
    // Handle both numeric and string formats
    const numDistance = typeof distance === 'string' 
      ? parseFloat(distance)
      : distance;
    return numDistance <= maxDistanceKm;
  });
};

/**
 * Check if restaurant is currently open
 * @param {Object} restaurant - Restaurant object with time property
 * @returns {boolean} True if open now
 */
export const isRestaurantOpen = (restaurant) => {
  if (!restaurant.time) return true;
  
  const [open, close] = restaurant.time.split('–').map(t => {
    const [hour, period] = t.trim().split(/(?=[AP]M)/);
    const h = parseInt(hour);
    return period.includes('PM') && h !== 12 ? h + 12 : h;
  });

  const now = new Date().getHours();
  return now >= open && now < close;
};

/**
 * Filter open restaurants only
 * @param {Array} restaurants - List of restaurants
 * @returns {Array} Open restaurants
 */
export const filterOpenNow = (restaurants) => {
  return restaurants.filter(isRestaurantOpen);
};

/**
 * Apply multiple filters at once
 * @param {Array} restaurants - List of restaurants
 * @param {Object} filters - Filter configuration object
 * @returns {Array} Filtered restaurants
 */
export const applyMultipleFilters = (restaurants, filters = {}) => {
  let result = restaurants;

  // Search filter
  if (filters.search) {
    result = advancedRestaurantSearch(result, filters.search);
  }

  // Category filter
  if (filters.category && filters.category !== 'All') {
    result = filterByCategory(result, filters.category);
  }

  // Rating filter
  if (filters.minRating && filters.minRating > 0) {
    result = filterByRating(result, filters.minRating);
  }

  // Price filter
  if (filters.priceRange) {
    const [min, max] = filters.priceRange;
    result = filterByPrice(result, min, max);
  } else if (filters.maxPrice !== undefined) {
    result = filterByPrice(result, 0, filters.maxPrice);
  }

  // Diet filter
  if (filters.diet && filters.diet !== 'All') {
    result = filterByDiet(result, filters.diet);
  }

  // Open now filter
  if (filters.openNow) {
    result = filterOpenNow(result);
  }

  // Distance filter
  if (filters.maxDistanceKm) {
    result = filterByDistance(result, filters.maxDistanceKm);
  }

  return result;
};

/**
 * Sort restaurants by specified criteria
 * @param {Array} restaurants - List of restaurants
 * @param {string} sortBy - Sort criteria: 'rating', 'distance', 'price', 'name', 'trending'
 * @returns {Array} Sorted restaurants
 */
export const sortRestaurants = (restaurants, sortBy = 'trending') => {
  const copy = [...restaurants];

  switch (sortBy) {
    case 'rating':
      return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));

    case 'distance':
      return copy.sort((a, b) => {
        const distA = a.distance || a.distanceKm || Infinity;
        const distB = b.distance || b.distanceKm || Infinity;
        return distA - distB;
      });

    case 'price':
      return copy.sort((a, b) => (a.priceNum || 0) - (b.priceNum || 0));

    case 'name':
      return copy.sort((a, b) => (a.name || '').localeCompare(b.name || ''));

    case 'trending':
    default:
      // Trending = high rating + low distance + recent
      return copy.sort((a, b) => {
        const scoreA = (a.rating || 0) * 2 - (a.distance || 0) * 0.1;
        const scoreB = (b.rating || 0) * 2 - (b.distance || 0) * 0.1;
        return scoreB - scoreA;
      });
  }
};

/**
 * Get search suggestions based on partial input
 * @param {Array} restaurants - List of restaurants
 * @param {string} query - Partial search query
 * @param {number} limit - Maximum number of suggestions (default: 5)
 * @returns {Array} Suggested restaurant names
 */
export const getSearchSuggestions = (restaurants, query, limit = 5) => {
  if (!query || query.trim().length < 2) return [];

  const lowerQuery = query.toLowerCase();
  const suggestions = new Set();

  restaurants.forEach(r => {
    // Name suggestions
    if (r.name.toLowerCase().includes(lowerQuery)) {
      suggestions.add(r.name);
    }
    // Category suggestions
    if (r.category.toLowerCase().includes(lowerQuery)) {
      suggestions.add(r.category);
    }
  });

  return Array.from(suggestions).slice(0, limit);
};
