import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const CartContext = createContext();

export const CartProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [cartItems, setCartItemsState] = useLocalStorage('cart', []);

  // Simulate loading delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const setCartItems = useCallback((value) => {
    setCartItemsState(value);
  }, [setCartItemsState]);

  const addToCart = useCallback((item) => {
    try {
      setCartItems(prev => {
        const existingItem = prev.find(cartItem => cartItem.id === item.id);
        if (existingItem) {
          return prev.map(cartItem =>
            cartItem.id === item.id
              ? { ...cartItem, quantity: cartItem.quantity + (item.quantity || 1) }
              : cartItem
          );
        }
        return [...prev, { ...item, quantity: item.quantity || 1 }];
      });
      setError(null);
    } catch (err) {
      setError('Failed to add item to cart');
      console.error(err);
    }
  }, [setCartItems]);

  const removeFromCart = useCallback((itemId) => {
    try {
      setCartItems(prev => prev.filter(item => item.id !== itemId));
      setError(null);
    } catch (err) {
      setError('Failed to remove item from cart');
      console.error(err);
    }
  }, [setCartItems]);

  const updateQuantity = useCallback((itemId, quantity) => {
    try {
      if (quantity <= 0) {
        removeFromCart(itemId);
      } else {
        setCartItems(prev =>
          prev.map(item =>
            item.id === itemId ? { ...item, quantity } : item
          )
        );
      }
      setError(null);
    } catch (err) {
      setError('Failed to update quantity');
      console.error(err);
    }
  }, [setCartItems, removeFromCart]);

  const clearCart = useCallback(() => {
    try {
      setCartItems([]);
      setError(null);
    } catch (err) {
      setError('Failed to clear cart');
      console.error(err);
    }
  }, [setCartItems]);

  const calculateTotal = useCallback(() => {
    return cartItems.reduce((total, item) => {
      const price = parseFloat(item.price?.replace('$', '') || 0);
      return total + (price * item.quantity);
    }, 0).toFixed(2);
  }, [cartItems]);

  const cartCount = cartItems.reduce((count, item) => count + item.quantity, 0);

  return (
    <CartContext.Provider value={{ 
      cartItems, 
      addToCart, 
      removeFromCart, 
      updateQuantity,
      clearCart, 
      calculateTotal,
      cartCount,
      loading,
      error
    }}>
      {children}
    </CartContext.Provider>
  );
};
