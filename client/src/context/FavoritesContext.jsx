import React, { createContext, useState, useEffect, useCallback } from 'react';
import { useLocalStorage } from '../hooks/useLocalStorage';

export const FavoritesContext = createContext();

export const FavoritesProvider = ({ children }) => {
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [favorites, setFavoritesState] = useLocalStorage('favorites', []);

  // Simulate loading delay
  useEffect(() => {
    const timer = setTimeout(() => {
      setLoading(false);
    }, 300);
    return () => clearTimeout(timer);
  }, []);

  const setFavorites = useCallback((value) => {
    setFavoritesState(value);
  }, [setFavoritesState]);

  const addFavorite = useCallback((restaurant) => {
    try {
      setFavorites(prev => {
        const exists = prev.find(fav => fav.id === restaurant.id);
        if (!exists) {
          return [...prev, restaurant];
        }
        return prev;
      });
      setError(null);
    } catch (err) {
      setError('Failed to add favorite');
      console.error(err);
    }
  }, []);

  const removeFavorite = useCallback((restaurantId) => {
    try {
      setFavorites(prev => prev.filter(fav => fav.id !== restaurantId));
      setError(null);
    } catch (err) {
      setError('Failed to remove favorite');
      console.error(err);
    }
  }, []);

  const isFavorite = useCallback((restaurantId) => {
    return favorites.some(fav => fav.id === restaurantId);
  }, [favorites]);

  const clearFavorites = useCallback(() => {
    try {
      setFavorites([]);
      setError(null);
    } catch (err) {
      setError('Failed to clear favorites');
      console.error(err);
    }
  }, []);

  return (
    <FavoritesContext.Provider value={{ 
      favorites, 
      addFavorite, 
      removeFavorite, 
      isFavorite,
      clearFavorites,
      loading,
      error
    }}>
      {children}
    </FavoritesContext.Provider>
  );
};
