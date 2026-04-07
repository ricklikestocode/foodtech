import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import FoodCard from '../components/FoodCard';
import { FavoritesContext } from '../context/FavoritesContext';
import { useTheme } from '../context/ThemeContext';

const Favorites = () => {
  const navigate = useNavigate();
  const { favorites } = useContext(FavoritesContext);
  const { isDarkMode } = useTheme();

  return (
    <div className={`min-h-screen pb-24 max-w-md mx-auto relative w-full ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>
      <div className={`px-6 py-6 border-b sticky top-0 z-10 ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
        <h1 className={`text-2xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Your Favorites</h1>
      </div>

      {favorites.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-[60vh] px-6 text-center">
          <div className={`w-24 h-24 rounded-full flex items-center justify-center mb-6 shadow-inner ${isDarkMode ? 'bg-gray-800' : 'bg-gray-50'}`}>
            <span className="text-5xl font-bold text-red-600">♥</span>
          </div>
          <h2 className={`text-xl font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>No favorites yet</h2>
          <p className={`font-medium ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Tap the heart icon on any restaurant or meal to save it for later.
          </p>
          <button 
            onClick={() => navigate('/home')}
            className="mt-8 bg-green-600 text-white font-bold py-3 px-8 rounded-full shadow-md hover:bg-green-700 transition-colors"
          >
            Start Exploring
          </button>
        </div>
      ) : (
        <div className="flex flex-col gap-4 p-4 items-center">
          {favorites.map(restaurant => (
            <div key={restaurant.id} className="w-full max-w-sm">
              <FoodCard restaurant={restaurant} />
            </div>
          ))}
        </div>
      )}

      <BottomNav />
    </div>
  );
};

export default Favorites;
