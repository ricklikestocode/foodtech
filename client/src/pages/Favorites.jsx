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
  const stickyHeaderStyle = { top: 'var(--app-navbar-height, 72px)' };

  return (
    <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto relative w-full flex md:flex-row flex-col ${isDarkMode ? 'bg-gray-900' : 'bg-white'}`}>

      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 w-full flex flex-col">
        <div style={stickyHeaderStyle} className={`px-6 md:px-8 py-6 border-b sticky z-[500] isolate ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-100'}`}>
          <h1 className={`text-2xl md:text-3xl font-bold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Your Favorites</h1>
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
          <div className="flex-1 flex flex-col gap-4 p-4 md:p-8 items-center md:items-start">
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 md:gap-6 w-full">
              {favorites.map(restaurant => (
                <div key={restaurant.id} className="flex justify-center">
                  <FoodCard restaurant={restaurant} />
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default Favorites;
