/**
 * Orders API Service
 * Handles order-related API calls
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

class OrderService {
  /**
   * Get user's orders
   * @returns {Promise<Array>} Array of orders
   */
  static async getOrders() {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDERS);
      return response.data;
    } catch (error) {
      console.error('Error fetching orders:', error);
      return [];
    }
  }

  /**
   * Get order details
   * @param {string|number} orderId - Order ID
   * @returns {Promise<Object>} Order details
   */
  static async getOrderDetail(orderId) {
    try {
      const response = await apiClient.get(API_CONFIG.ENDPOINTS.ORDER_DETAIL(orderId));
      return response.data;
    } catch (error) {
      console.error('Error fetching order detail:', error);
      throw new Error('Failed to fetch order details');
    }
  }

  /**
   * Create new order
   * @param {Object} orderData - Order data
   * @returns {Promise<Object>} Created order
   */
  static async createOrder(orderData) {
    try {
      const response = await apiClient.post(API_CONFIG.ENDPOINTS.ORDERS, orderData);
      return response.data;
    } catch (error) {
      console.error('Error creating order:', error);
      throw new Error('Failed to create order');
    }
  }

  /**
   * Cancel order
   * @param {string|number} orderId - Order ID
   * @returns {Promise<Object>} Updated order
   */
  static async cancelOrder(orderId) {
    try {
      const response = await apiClient.patch(
        API_CONFIG.ENDPOINTS.ORDER_DETAIL(orderId),
        { status: 'cancelled' }
      );
      return response.data;
    } catch (error) {
      console.error('Error cancelling order:', error);
      throw new Error('Failed to cancel order');
    }
  }

  /**
   * Track order status
   * @param {string|number} orderId - Order ID
   * @returns {Promise<Object>} Order with status
   */
  static async trackOrder(orderId) {
    try {
      const response = await apiClient.get(`${API_CONFIG.ENDPOINTS.ORDER_DETAIL(orderId)}/track`);
      return response.data;
    } catch (error) {
      console.error('Error tracking order:', error);
      throw new Error('Failed to track order');
    }
  }
}

export default OrderService;
