import { useState, useEffect, useContext } from 'react';
import { useToast } from '../context/ToastContext';
import { CartContext } from '../context/CartContext';
import { FavoritesContext } from '../context/FavoritesContext';

// UseDebounce hook for search
export const useDebounce = (value, delay = 300) => {
  const [debouncedValue, setDebouncedValue] = useState(value);

  useEffect(() => {
    const handler = setTimeout(() => {
      setDebouncedValue(value);
    }, delay);

    return () => clearTimeout(handler);
  }, [value, delay]);

  return debouncedValue;
};

// useAddToCart hook with toast feedback
export const useAddToCart = () => {
  const { addToCart } = useContext(CartContext);
  const { showToast } = useToast();

  const handleAddToCart = (item) => {
    addToCart(item);
    showToast(`${item.name} added to cart`, 'success', 2000);
  };

  return { handleAddToCart };
};

// useFavorite hook with toast feedback
export const useFavorite = () => {
  const { addFavorite, removeFavorite, isFavorite } = useContext(FavoritesContext);
  const { showToast } = useToast();

  const handleToggleFavorite = (restaurant) => {
    if (isFavorite(restaurant.id)) {
      removeFavorite(restaurant.id);
      showToast('Removed from favorites', 'info', 2000);
    } else {
      addFavorite(restaurant);
      showToast('Added to favorites', 'success', 2000);
    }
  };

  return { handleToggleFavorite, isFavorite };
};

// useAsync hook for managing async operations
export const useAsync = (asyncFunction, immediate = true) => {
  const [status, setStatus] = useState('idle');
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);

  const execute = async () => {
    setStatus('pending');
    setData(null);
    setError(null);
    try {
      const response = await asyncFunction();
      setData(response);
      setStatus('success');
    } catch (error) {
      setError(error);
      setStatus('error');
    }
  };

  useEffect(() => {
    if (immediate) {
      execute();
    }
  }, [immediate]);

  return { execute, status, data, error };
};

// useLocalStorage hook
export const useLocalStorage = (key, initialValue) => {
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error(error);
      return initialValue;
    }
  });

  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error(error);
    }
  };

  return [storedValue, setValue];
};

// usePageTransition hook
export const usePageTransition = () => {
  const [isTransitioning, setIsTransitioning] = useState(false);

  const transitionToPage = async (callback) => {
    setIsTransitioning(true);
    await new Promise(resolve => setTimeout(resolve, 150));
    callback();
    await new Promise(resolve => setTimeout(resolve, 50));
    setIsTransitioning(false);
  };

  return { isTransitioning, transitionToPage };
};
