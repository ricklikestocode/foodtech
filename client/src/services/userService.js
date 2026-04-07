/**
 * User API Service
 * Handles user profile and authentication-related API calls
 */

import axios from 'axios';
import API_CONFIG from './apiConfig';

const apiClient = axios.create({
  baseURL: API_CONFIG.BASE_URL,
  timeout: API_CONFIG.TIMEOUT,
  headers: {
    'Content-Type': 'application/json'
  }
});

class UserService {
  /**
   * Get user profile
   * @returns {Promise<Object>} User profile
   */
  static async getProfile() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.USER_PROFILE);
      return response.data;
    } catch (error) {
      console.error('Error fetching profile:', error);
      throw new Error('Failed to fetch user profile');
    }
  }

  /**
   * Update user profile
   * @param {Object} profileData - Updated profile data
   * @returns {Promise<Object>} Updated profile
   */
  static async updateProfile(profileData) {
    try {
      const response = await apiClient.patch(API_CONFIG.ENDPOINTS.USER_PROFILE, profileData);
      return response.data;
    } catch (error) {
      console.error('Error updating profile:', error);
      throw new Error('Failed to update profile');
    }
  }

  /**
   * Get user favorites
   * @returns {Promise<Array>} Array of favorite restaurants
   */
  static async getFavorites() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.USER_FAVORITES);
      return response.data;
    } catch (error) {
      console.error('Error fetching favorites:', error);
      return [];
    }
  }

  /**
   * Add favorite restaurant
   * @param {string|number} restaurantId - Restaurant ID
   * @returns {Promise<Object>} Updated favorites
   */
  static async addFavorite(restaurantId) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.USER_FAVORITES, {
        restaurantId
      });
      return response.data;
    } catch (error) {
      console.error('Error adding favorite:', error);
      throw new Error('Failed to add favorite');
    }
  }

  /**
   * Remove favorite restaurant
   * @param {string|number} restaurantId - Restaurant ID
   * @returns {Promise<Object>} Updated favorites
   */
  static async removeFavorite(restaurantId) {
    try {
      const response = await apiClient.delete(
        `${API_CONFIG.ENDPOINTS.USER_FAVORITES}/${restaurantId}`
      );
      return response.data;
    } catch (error) {
      console.error('Error removing favorite:', error);
      throw new Error('Failed to remove favorite');
    }
  }

  /**
   * Clear all favorites
   * @returns {Promise<Object>} Empty favorites
   */
  static async clearFavorites() {
    try {
      const response = await apiClient.delete(API_CONFIG.ENDPOINTS.USER_FAVORITES);
      return response.data;
    } catch (error) {
      console.error('Error clearing favorites:', error);
      throw new Error('Failed to clear favorites');
    }
  }
}

export default UserService;
