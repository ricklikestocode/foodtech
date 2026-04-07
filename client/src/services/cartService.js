/**
 * Cart API Service
 * Handles all cart-related API calls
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

class CartService {
  /**
   * Get current cart
   * @returns {Promise<Object>} Cart object
   */
  static async getCart() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.CART);
      return response.data;
    } catch (error) {
      console.error('Error fetching cart:', error);
      return { items: [], total: 0 };
    }
  }

  /**
   * Add item to cart
   * @param {string|number} restaurantId - Restaurant ID
   * @param {string|number} itemId - Item ID
   * @param {number} quantity - Quantity
   * @returns {Promise<Object>} Updated cart
   */
  static async addToCart(restaurantId, itemId, quantity = 1) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.CART, {
        restaurantId,
        itemId,
        quantity
      });
      return response.data;
    } catch (error) {
      console.error('Error adding to cart:', error);
      throw new Error('Failed to add item to cart');
    }
  }

  /**
   * Remove item from cart
   * @param {string|number} itemId - Item ID
   * @returns {Promise<Object>} Updated cart
   */
  static async removeFromCart(itemId) {
    try {
      const response = await apiClient.delete(`${API_CONFIG.ENDPOINTS.CART}/${itemId}`);
      return response.data;
    } catch (error) {
      console.error('Error removing from cart:', error);
      throw new Error('Failed to remove item from cart');
    }
  }

  /**
   * Clear cart
   * @returns {Promise<Object>} Empty cart
   */
  static async clearCart() {
    try {
      const response = await apiClient.delete(API_CONFIG.ENDPOINTS.CART);
      return response.data;
    } catch (error) {
      console.error('Error clearing cart:', error);
      throw new Error('Failed to clear cart');
    }
  }
}

export default CartService;
