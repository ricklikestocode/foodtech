/**
 * Restaurant API Service
 * Handles all restaurant-related API calls
 * Abstracts API logic from components
 */

import axios from 'axios';
import API_CONFIG from './apiConfig';

/**
 * Create axios instance with default config
 */
const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

/**
 * Retry logic for failed requests
 */
const retryRequest = async (config, attempts = 0) => {
  try {
    return await apiClient.request(config);
  } catch (error) {
    if (attempts < API_CONFIG.RETRY_ATTEMPTS && error.response?.status >= 500) {
      await new Promise(resolve => setTimeout(resolve, API_CONFIG.RETRY_DELAY * (attempts + 1)));
      return retryRequest(config, attempts + 1);
    }
    throw error;
  }
};

/**
 * Restaurant API Service
 */
class RestaurantService {
  /**
   * Get all restaurants with optional filters
   * @param {object} params - Filter parameters (search, category, rating, price, etc.)
   * @returns {Promise<Array>} Array of restaurants
   */
  static async searchRestaurants(params = {}) {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANTS_SEARCH,
        params
      });
      return response.data;
    } catch (error) {
      console.error('Error searching restaurants:', error);
      throw new Error('Failed to search restaurants. Please try again.');
    }
  }

  /**
   * Get restaurants nearby user location
   * @param {number} latitude - User latitude
   * @param {number} longitude - User longitude
   * @param {number} radiusKm - Search radius in km
   * @returns {Promise<Array>} Array of nearby restaurants
   */
  static async getNearbyRestaurants(latitude, longitude, radiusKm = API_CONFIG.DEFAULT_RADIUS_KM) {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANTS_NEARBY,
        params: { latitude, longitude, radiusKm }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching nearby restaurants:', error);
      throw new Error('Failed to fetch nearby restaurants.');
    }
  }

  /**
   * Get restaurant details
   * @param {string|number} restaurantId - Restaurant ID
   * @returns {Promise<Object>} Restaurant details
   */
  static async getRestaurantDetail(restaurantId) {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANT_DETAIL(restaurantId)
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching restaurant details:', error);
      throw new Error('Failed to fetch restaurant details.');
    }
  }

  /**
   * Upload a new food listing for a restaurant user
   * @param {string|number} restaurantId - Restaurant ID
   * @param {object} payload - Listing payload
   * @returns {Promise<object>} Created listing
   */
  static async uploadFoodListing(restaurantId, payload) {
    try {
      const response = await retryRequest({
        method: 'POST',
        url: API_CONFIG.ENDPOINTS.RESTAURANT_FOODS(restaurantId),
        data: payload
      });
      return response.data;
    } catch (error) {
      console.error('Error uploading food listing:', error);
      throw new Error(error.response?.data?.message || 'Failed to upload food listing.');
    }
  }

  /**
   * Get all currently live food listings
   * @returns {Promise<Array>} Live food listings
   */
  static async getLiveFoodListings() {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANTS_LIVE_FOODS
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching live food listings:', error);
      throw new Error('Failed to fetch live food listings.');
    }
  }

  /**
   * Get all restaurants
   * @returns {Promise<Array>} Array of all restaurants
   */
  static async getAllRestaurants() {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANTS
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching restaurants:', error);
      throw new Error('Failed to fetch restaurants.');
    }
  }

  /**
   * Filter restaurants by category
   * @param {string} category - Category name
   * @returns {Promise<Array>} Filtered restaurants
   */
  static async getRestaurantsByCategory(category) {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANTS_SEARCH,
        params: { category }
      });
      return response.data;
    } catch (error) {
      console.error('Error fetching restaurants by category:', error);
      throw new Error(`Failed to fetch ${category} restaurants.`);
    }
  }

  /**
   * Filter restaurants with advanced filters
   * @param {object} filters - Filter object
   * @returns {Promise<Array>} Filtered restaurants
   */
  static async filterRestaurants(filters) {
    try {
      const response = await retryRequest({
        method: 'GET',
        url: API_CONFIG.ENDPOINTS.RESTAURANTS_SEARCH,
        params: filters
      });
      return response.data;
    } catch (error) {
      console.error('Error filtering restaurants:', error);
      throw new Error('Failed to filter restaurants.');
    }
  }

  /**
   * Sort restaurants by criteria
   * @param {Array} restaurants - Array of restaurants
   * @param {string} sortBy - Sort criteria (distance, rating, trending, price)
   * @returns {Array} Sorted restaurants
   */
  static sortRestaurants(restaurants, sortBy = 'trending') {
    const copy = [...restaurants];
    
    switch (sortBy) {
      case 'distance':
        return copy.sort((a, b) => (a.distance || 0) - (b.distance || 0));
      
      case 'rating':
        return copy.sort((a, b) => (b.rating || 0) - (a.rating || 0));
      
      case 'price':
        return copy.sort((a, b) => (a.priceNum || 0) - (b.priceNum || 0));
      
      case 'trending':
      default:
        // Trending = high rating + recent + good distance
        return copy.sort((a, b) => {
          const scoreA = (a.rating || 0) * 0.5 - (a.distance || 0) * 0.2;
          const scoreB = (b.rating || 0) * 0.5 - (b.distance || 0) * 0.2;
          return scoreB - scoreA;
        });
    }
  }
}

export default RestaurantService;
