import React, { useEffect, useState, useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import RestaurantService from '../services/restaurantService';
import { CartContext } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

// Utility to generate random food images
const getRandomFoodImage = (itemName, index) => {
  const foodCategories = ['pizza', 'burger', 'salad', 'pasta', 'curry', 'sushi', 'tacos', 'soup', 'steak', 'rice'];
  const category = foodCategories[index % foodCategories.length];
  return `https://loremflickr.com/400/300/${category}?random=${Math.random()}`;
};

const Household = () => {
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const { isDarkMode } = useTheme();
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedItem, setSelectedItem] = useState(null);
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);
  const stickyHeaderStyle = { top: 'var(--app-navbar-height, 72px)' };

  useEffect(() => {
    const fetchHouseholdItems = async () => {
      try {
        setLoading(true);
        const restaurants = await RestaurantService.getAllRestaurants();
        
        // Collect all household items from all restaurants
        const allHouseholdItems = [];
        let imageIndex = 0;
        restaurants.forEach((restaurant) => {
          const householdItems = restaurant.menu?.filter(item => item.listingType === 'household') || [];
          householdItems.forEach((item) => {
            allHouseholdItems.push({
              ...item,
              restaurantId: restaurant.id,
              restaurantName: restaurant.name,
              restaurantCategory: restaurant.category,
              image: getRandomFoodImage(item.name, imageIndex++)
            });
          });
        });
        
        setItems(allHouseholdItems);
        if (allHouseholdItems.length > 0) {
          setSelectedItem(allHouseholdItems[0]);
        }
      } catch (err) {
        console.error('Error fetching household items:', err);
      } finally {
        setLoading(false);
      }
    };

    fetchHouseholdItems();
  }, []);

  const handleAddToCart = () => {
    if (!selectedItem) return;

    addToCart({
      id: `household-${selectedItem.id}`,
      restaurantId: selectedItem.restaurantId,
      restaurantName: selectedItem.restaurantName,
      name: selectedItem.name,
      description: selectedItem.description,
      image: selectedItem.image,
      price: `$${Number(selectedItem.price).toFixed(2)}`,
      priceNum: Number(selectedItem.price),
      quantity,
      category: 'Household'
    });
    
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
    setTimeout(() => navigate('/cart'), 600);
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  if (loading) {
    return (
      <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto w-full flex md:flex-row flex-col ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
          <BottomNav isSidebar={true} />
        </div>
        <div className="flex-1 md:ml-64 flex items-center justify-center">
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-500'}>Loading household items...</p>
        </div>
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto w-full flex md:flex-row flex-col ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
        <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
          <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
          <BottomNav isSidebar={true} />
        </div>
        <div className="flex-1 md:ml-64 flex flex-col items-center justify-center px-6 text-center">
          <p className={`text-lg font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>No household items yet</p>
          <p className={`text-sm mt-2 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
            Be the first to list surplus food from your home.
          </p>
          <button
            onClick={() => navigate('/restaurant-upload')}
            className="mt-4 bg-green-600 text-white px-6 py-2 rounded-full hover:bg-green-700"
          >
            List Your Food
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto w-full flex md:flex-row flex-col ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>

      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      <div className="flex-1 md:ml-64 w-full flex flex-col">
        <div style={stickyHeaderStyle} className={`sticky z-[500] isolate px-4 md:px-8 py-4 border-b ${isDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} flex items-center gap-3`}>
          <button
            onClick={() => navigate(-1)}
            className={`p-2 rounded-lg ${isDarkMode ? 'hover:bg-gray-800' : 'hover:bg-gray-100'}`}
          >
            <svg className={`w-5 h-5 ${isDarkMode ? 'text-white' : 'text-gray-700'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <div>
            <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Household Food</h1>
            <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Food from home • {items.length} items</p>
          </div>
        </div>

        <div className="p-4 md:p-8 md:grid md:grid-cols-2 md:gap-8">
          <div>
            <div className={`p-4 rounded-lg ${isDarkMode ? 'bg-blue-900 border border-blue-700' : 'bg-blue-50 border border-blue-200'}`}>
              <p className={`text-sm ${isDarkMode ? 'text-blue-200' : 'text-blue-700'}`}>
                🏠 Support home cooks sharing surplus food! These are items prepared by individuals and sold online.
              </p>
            </div>

            <div className="mt-4 space-y-3">
              <h3 className={`text-sm font-semibold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>Available Items</h3>
              {items.map((item) => (
                <button
                  key={item.id}
                  onClick={() => { setSelectedItem(item); setQuantity(1); }}
                  className={`w-full text-left border rounded-xl overflow-hidden transition-all ${
                    selectedItem?.id === item.id
                      ? isDarkMode ? 'border-green-400 bg-green-900' : 'border-green-500 bg-green-50'
                      : isDarkMode ? 'border-gray-700 hover:border-green-600' : 'border-gray-100 hover:border-green-300'
                  }`}
                >
                  <div className="flex gap-3">
                    <img
                      src={item.image}
                      alt={item.name}
                      className="w-24 h-24 object-cover rounded-lg"
                    />
                    <div className="flex-1 p-3 flex flex-col justify-between">
                      <div>
                        <p className={`font-semibold ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{item.name}</p>
                        <p className={`text-xs mt-1 ${isDarkMode ? 'text-gray-500' : 'text-gray-600'}`}>
                          {item.description || 'Home prepared food'}
                        </p>
                      </div>
                      <div className="flex justify-between items-end">
                        <p className={`font-bold ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>${Number(item.price).toFixed(2)}</p>
                        {selectedItem?.id === item.id && (
                          <p className={`text-xs font-semibold ${isDarkMode ? 'text-green-400' : 'text-green-700'}`}>✓ Selected</p>
                        )}
                      </div>
                    </div>
                  </div>
                </button>
              ))}
            </div>
          </div>

          <div className="mt-4 md:mt-0">
            {selectedItem && (
              <>
                <img
                  src={selectedItem.image}
                  alt={selectedItem.name}
                  className="w-full h-52 object-cover rounded-2xl shadow-lg"
                />

                <div className={`px-6 py-6 mt-4 shadow-sm rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                  <h3 className={`text-lg font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Details</h3>
                  <div className={`space-y-2 text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                    <p><span className="font-semibold">Item:</span> {selectedItem.name}</p>
                    <p><span className="font-semibold">Price:</span> ${Number(selectedItem.price).toFixed(2)}</p>
                    <p><span className="font-semibold">Available:</span> {selectedItem.quantity} units</p>
                    <p><span className="font-semibold">Status:</span> {selectedItem.isLive ? '🟢 Available' : '🔴 Unavailable'}</p>
                  </div>
                </div>

                <div className={`px-6 py-6 mt-4 shadow-sm rounded-2xl ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
                  <h3 className={`text-lg font-bold mb-2 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>Quantity</h3>
                  <div className={`flex items-center justify-between rounded-xl p-4 border ${isDarkMode ? 'bg-gray-900 border-gray-700' : 'bg-gray-50 border-gray-200'}`}>
                    <button
                      onClick={decrementQuantity}
                      className="w-10 h-10 bg-red-500 text-white rounded-lg font-bold text-xl hover:bg-red-600 transition-colors"
                    >
                      −
                    </button>

                    <span className={`text-2xl font-bold w-16 text-center ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>{quantity}</span>

                    <button
                      onClick={incrementQuantity}
                      className="w-10 h-10 bg-green-600 text-white rounded-lg font-bold text-xl hover:bg-green-700 transition-colors"
                    >
                      +
                    </button>
                  </div>

                  <p className={`text-sm mt-3 text-center ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Total: <span className={`font-bold text-lg ${isDarkMode ? 'text-green-400' : 'text-green-600'}`}>${(Number(selectedItem.price) * quantity).toFixed(2)}</span>
                  </p>
                </div>

                <button
                  onClick={handleAddToCart}
                  className="hidden md:block w-full mt-4 bg-green-600 text-white font-bold py-4 px-6 rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 hover:shadow-xl active:scale-95"
                >
                  Add to Cart
                </button>
              </>
            )}
          </div>
        </div>

        {selectedItem && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-xs z-40 md:hidden">
            <button
              onClick={handleAddToCart}
              className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 hover:shadow-xl active:scale-95"
            >
              Add to Cart
            </button>
          </div>
        )}

        {showToast && (
          <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-lg animate-pulse z-40">
            Added to cart!
          </div>
        )}
      </div>
    </div>
  );
};

export default Household;
