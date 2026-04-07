import React, { useState, useContext } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import { MOCK_RESTAURANTS } from '../data/mockData';

const FAKE_MENU_BY_CATEGORY = {
  'Meals': [
    { id: 'm1', name: 'Chef Special Bowl', description: 'Seasonal vegetables, grains, and house sauce', price: 9.99 },
    { id: 'm2', name: 'Smoky Wrap', description: 'Grilled filling, crisp greens, and chili mayo', price: 8.49 },
    { id: 'm3', name: 'Protein Plate', description: 'Main protein with roasted sides and dip', price: 11.25 },
    { id: 'm4', name: 'Quick Combo', description: 'Mini meal combo for fast pickup', price: 7.75 }
  ],
  'Bread & pastries': [
    { id: 'b1', name: 'Butter Croissant', description: 'Flaky layered pastry baked this morning', price: 3.25 },
    { id: 'b2', name: 'Chocolate Danish', description: 'Crisp pastry with dark chocolate center', price: 3.95 },
    { id: 'b3', name: 'Blueberry Muffin', description: 'Soft muffin loaded with blueberries', price: 2.85 },
    { id: 'b4', name: 'Sourdough Slice Box', description: 'Fresh sourdough slices with dip spread', price: 4.5 }
  ],
  'Groceries': [
    { id: 'g1', name: 'Snack Saver Pack', description: 'Mixed chips, bars, and trail bites', price: 5.99 },
    { id: 'g2', name: 'Fruit & Nut Box', description: 'Dried fruits and roasted nuts blend', price: 4.75 },
    { id: 'g3', name: 'Breakfast Starter Kit', description: 'Granola, milk drink, and fruit cup', price: 6.25 },
    { id: 'g4', name: 'Healthy Pantry Mix', description: 'Whole grain crackers and nut butter', price: 5.5 }
  ]
};

const RestaurantDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useContext(CartContext);
  const [quantity, setQuantity] = useState(1);
  const [showToast, setShowToast] = useState(false);

  const restaurant = MOCK_RESTAURANTS.find(r => r.id === parseInt(id, 10));
  const menuItems = (restaurant?.menu && restaurant.menu.length > 0)
    ? restaurant.menu
    : FAKE_MENU_BY_CATEGORY[restaurant?.category] || FAKE_MENU_BY_CATEGORY['Meals'];
  const [selectedDishIndex, setSelectedDishIndex] = useState(0);
  const selectedDish = menuItems[selectedDishIndex] || menuItems[0];
  const selectedDishPrice = Number(selectedDish?.price || restaurant?.priceNum || 0);
  const selectedDishPriceLabel = `$${selectedDishPrice.toFixed(2)}`;

  if (!restaurant) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-white">
        <p className="text-gray-500 text-lg">Restaurant not found</p>
      </div>
    );
  }

  const handleAddToCart = () => {
    if (!selectedDish) return;

    addToCart({
      id: `${restaurant.id}-${selectedDish.name}`,
      restaurantId: restaurant.id,
      restaurantName: restaurant.name,
      name: selectedDish.name,
      description: selectedDish.description || restaurant.description,
      image: restaurant.image,
      category: restaurant.category,
      price: selectedDishPriceLabel,
      priceNum: selectedDishPrice,
      quantity
    });
    setShowToast(true);
    setTimeout(() => setShowToast(false), 2000);
    setTimeout(() => navigate('/cart'), 600);
  };

  const incrementQuantity = () => setQuantity(prev => prev + 1);
  const decrementQuantity = () => setQuantity(prev => (prev > 1 ? prev - 1 : 1));

  return (
    <div className="min-h-screen bg-gray-50 pb-20 max-w-md mx-auto relative w-full">
      {/* Back Button */}
      <button
        onClick={() => navigate(-1)}
        className="absolute top-4 left-4 z-30 bg-white rounded-full p-2 shadow-md hover:bg-gray-100 transition-colors"
      >
        <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
        </svg>
      </button>

      {/* Banner Image */}
      <div className="h-64 w-full relative overflow-hidden bg-gray-200">
        <img
          src={restaurant.image}
          alt={restaurant.name}
          className="w-full h-full object-cover"
        />
      </div>

      {/* Restaurant Info */}
      <div className="px-6 py-6 bg-white shadow-sm">
        <div className="flex justify-between items-start mb-3">
          <div>
            <h1 className="text-3xl font-bold text-gray-800 mb-2">{restaurant.name}</h1>
            <p className="text-gray-600 font-medium">{restaurant.category}</p>
          </div>
          <div className="bg-green-50 px-4 py-2 rounded-lg">
            <span className="text-xl font-bold text-green-600">★ {restaurant.rating}</span>
          </div>
        </div>

        <div className="mt-3 rounded-xl bg-gray-50 border border-gray-200 p-3">
          <p className="text-xs uppercase tracking-wide font-semibold text-gray-500 mb-1">About Restaurant</p>
          <p className="text-sm text-gray-700 font-medium">
            {restaurant.description || 'Fresh food options with quick pickup and great value.'}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4 mt-4 pt-4 border-t border-gray-200">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z" />
            </svg>
            <span className="text-sm text-gray-600 font-medium">{restaurant.time}</span>
          </div>
          <div className="flex items-center gap-2">
            <span className="text-2xl font-bold text-green-600">{restaurant.price}</span>
          </div>
        </div>

        {restaurant.diet !== 'None' && (
          <div className="mt-4 inline-block bg-orange-50 px-3 py-1 rounded-full">
            <span className="text-xs font-bold text-orange-600">{restaurant.diet}</span>
          </div>
        )}
      </div>

      {/* Fake Menu */}
      <div className="px-4 mt-4">
        <div className="bg-white shadow-sm rounded-2xl p-5">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-lg font-bold text-gray-800">Menu</h3>
            <span className="text-xs font-semibold bg-green-50 text-green-700 px-2 py-1 rounded-full">
              Demo items
            </span>
          </div>

          <div className="space-y-3">
            {menuItems.map((item, idx) => (
              <button
                key={item.id || `${item.name}-${idx}`}
                onClick={() => setSelectedDishIndex(idx)}
                className={`w-full text-left border rounded-xl p-3 transition-all ${
                  idx === selectedDishIndex
                    ? 'border-green-500 bg-green-50'
                    : 'border-gray-100 hover:border-green-300'
                }`}
              >
                <div className="flex justify-between items-start gap-3">
                  <div>
                    <p className="font-semibold text-gray-800">{item.name}</p>
                    <p className="text-sm text-gray-500 mt-1">
                      {item.description || 'Chef-made dish prepared fresh for pickup.'}
                    </p>
                  </div>
                  <p className="font-bold text-green-600 whitespace-nowrap">${Number(item.price).toFixed(2)}</p>
                </div>
                {idx === selectedDishIndex && (
                  <p className="text-xs font-semibold text-green-700 mt-2">Selected dish</p>
                )}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Quantity Selector */}
      <div className="px-6 py-6 bg-white mt-4 shadow-sm rounded-2xl mx-4">
        <h3 className="text-lg font-bold text-gray-800 mb-2">Quantity</h3>
        <p className="text-sm text-gray-600 mb-4">
          {selectedDish ? `Selected: ${selectedDish.name}` : 'Select a dish from the menu'}
        </p>
        
        <div className="flex items-center justify-between bg-gray-50 rounded-xl p-4 border border-gray-200">
          <button
            onClick={decrementQuantity}
            className="w-10 h-10 bg-green-600 text-white rounded-lg font-bold text-xl hover:bg-green-700 transition-colors"
          >
            −
          </button>
          
          <span className="text-2xl font-bold text-gray-800 w-16 text-center">{quantity}</span>
          
          <button
            onClick={incrementQuantity}
            className="w-10 h-10 bg-green-600 text-white rounded-lg font-bold text-xl hover:bg-green-700 transition-colors"
          >
            +
          </button>
        </div>

        <p className="text-sm text-gray-500 mt-3 text-center">
          Total: <span className="font-bold text-green-600 text-lg">${(selectedDishPrice * quantity).toFixed(2)}</span>
        </p>
      </div>

      {/* Call to Action */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[calc(100%-3rem)] max-w-xs">
        <button
          onClick={handleAddToCart}
          className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-full shadow-lg hover:bg-green-700 transition-all duration-300 hover:shadow-xl active:scale-95"
        >
          Add Selected Dish
        </button>
      </div>

      {/* Toast Notification */}
      {showToast && (
        <div className="fixed bottom-24 left-1/2 -translate-x-1/2 bg-green-600 text-white px-6 py-3 rounded-full shadow-lg animate-pulse z-40">
          Added to cart!
        </div>
      )}
    </div>
  );
};

export default RestaurantDetails;
