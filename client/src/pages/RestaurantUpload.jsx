import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import RestaurantService from '../services/restaurantService';
import { useTheme } from '../context/ThemeContext';

const RestaurantUpload = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const stickyHeaderStyle = { top: 'var(--app-navbar-height, 72px)' };

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    restaurantId: '',
    sellerName: '',
    name: '',
    description: '',
    price: '',
    quantity: 1,
    isLive: true,
    listingType: 'restaurant'
  });

  const selectedRestaurant = useMemo(
    () => restaurants.find((r) => String(r.id) === String(form.restaurantId)),
    [restaurants, form.restaurantId]
  );

  useEffect(() => {
    const fetchRestaurants = async () => {
      try {
        const data = await RestaurantService.getAllRestaurants();
        setRestaurants(data || []);
        if (data?.length > 0) {
          setForm((prev) => ({ ...prev, restaurantId: String(data[0].id) }));
        }
      } catch (fetchErr) {
        setError('Could not load restaurants. Make sure backend is running on port 5000.');
      } finally {
        setLoading(false);
      }
    };

    fetchRestaurants();
  }, []);

  const onChange = (key, value) => {
    setForm((prev) => ({ ...prev, [key]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setMessage('');

    if (!form.restaurantId || !form.name.trim() || Number(form.price) <= 0 || Number(form.quantity) <= 0) {
      setError('Please fill all required fields with valid values.');
      return;
    }

    setSubmitting(true);
    try {
      await RestaurantService.uploadFoodListing(form.restaurantId, {
        name: form.name.trim(),
        description: form.description.trim(),
        price: Number(form.price),
        quantity: Number(form.quantity),
        isLive: Boolean(form.isLive),
        listingType: form.listingType
      });

      setMessage('Food listing uploaded successfully. It is now live in backend database.');
      setForm((prev) => ({
        ...prev,
        sellerName: '',
        name: '',
        description: '',
        price: '',
        quantity: 1,
        isLive: true,
        listingType: 'restaurant'
      }));
    } catch (submitErr) {
      setError(submitErr.message || 'Failed to upload food listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto w-full flex md:flex-row flex-col ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>

      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      {/* Main Content Area */}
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
          <h1 className={`text-lg font-bold ${isDarkMode ? 'text-white' : 'text-gray-900'}`}>Restaurant Upload</h1>
          <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>Create live food listings</p>
        </div>
      </div>

      <div className="p-4 md:p-8">
        {loading ? (
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>Loading restaurants...</p>
        ) : (
          <>
            {/* Tabs for Upload Type */}
            <div className="flex gap-2 mb-6">
              <button
                onClick={() => onChange('listingType', 'restaurant')}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                  form.listingType === 'restaurant'
                    ? isDarkMode ? 'bg-green-600 text-white' : 'bg-green-600 text-white'
                    : isDarkMode ? 'bg-gray-800 text-gray-400 border border-gray-700' : 'bg-gray-200 text-gray-600 border border-gray-300'
                }`}
              >
                🍽️ Restaurant
              </button>
              <button
                onClick={() => onChange('listingType', 'household')}
                className={`flex-1 py-2 px-4 rounded-lg font-semibold transition-all ${
                  form.listingType === 'household'
                    ? isDarkMode ? 'bg-blue-600 text-white' : 'bg-blue-600 text-white'
                    : isDarkMode ? 'bg-gray-800 text-gray-400 border border-gray-700' : 'bg-gray-200 text-gray-600 border border-gray-300'
                }`}
              >
                🏠 Household
              </button>
            </div>

            {/* Info Banner */}
            {form.listingType === 'household' && (
              <div className={`mb-6 p-4 rounded-lg ${isDarkMode ? 'bg-blue-900 border border-blue-700' : 'bg-blue-50 border border-blue-200'}`}>
                <p className={`text-sm ${isDarkMode ? 'text-blue-200' : 'text-blue-700'}`}>
                  <span className="font-semibold">🏠 Household Listing:</span> Food prepared and sold from your home. This will appear in the separate Household Marketplace section.
                </p>
              </div>
            )}

            {form.listingType === 'restaurant' && (
              <div className={`mb-6 p-4 rounded-lg ${isDarkMode ? 'bg-green-900 border border-green-700' : 'bg-green-50 border border-green-200'}`}>
                <p className={`text-sm ${isDarkMode ? 'text-green-200' : 'text-green-700'}`}>
                  <span className="font-semibold">🍽️ Restaurant Listing:</span> Food items for your restaurant menu. This will appear in your restaurant's menu page.
                </p>
              </div>
            )}

            <form onSubmit={handleSubmit} className={`rounded-2xl p-4 shadow-sm border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} space-y-4`}>
            <div>
              <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>
                {form.listingType === 'household' ? 'Your Name' : 'Restaurant'}
              </label>
              {form.listingType === 'restaurant' ? (
                <select
                  value={form.restaurantId}
                  onChange={(e) => onChange('restaurantId', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                >
                  {restaurants.map((restaurant) => (
                    <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>
                  ))}
                </select>
              ) : (
                <input
                  type="text"
                  placeholder="Your name or business name"
                  value={form.sellerName}
                  onChange={(e) => onChange('sellerName', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              )}
              {selectedRestaurant?.description && form.listingType === 'restaurant' && (
                <p className={`mt-2 text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-600'}`}>
                  {selectedRestaurant.description}
                </p>
              )}
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Dish name</label>
              <input
                value={form.name}
                onChange={(e) => onChange('name', e.target.value)}
                placeholder="Example: Veggie Rescue Bowl"
                className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
              />
            </div>

            <div>
              <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Dish description</label>
              <textarea
                value={form.description}
                onChange={(e) => onChange('description', e.target.value)}
                rows={3}
                placeholder="Short description for customers"
                className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
              />
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Price ($)</label>
                <input
                  type="number"
                  step="0.01"
                  min="0.01"
                  value={form.price}
                  onChange={(e) => onChange('price', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>
              <div>
                <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Quantity</label>
                <input
                  type="number"
                  min="1"
                  value={form.quantity}
                  onChange={(e) => onChange('quantity', e.target.value)}
                  className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
                />
              </div>
            </div>

            <label className="flex items-center gap-2">
              <input
                type="checkbox"
                checked={form.isLive}
                onChange={(e) => onChange('isLive', e.target.checked)}
              />
              <span className={`text-sm ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Set listing as live</span>
            </label>

            {error && <p className="text-sm text-red-500">{error}</p>}
            {message && <p className="text-sm text-green-600">{message}</p>}

            <button
              type="submit"
              disabled={submitting || loading}
              className="w-full bg-green-600 text-white rounded-xl py-3 font-semibold disabled:opacity-60"
            >
              {submitting ? 'Uploading...' : 'Upload Food Listing'}
            </button>
          </form>
          </>
        )}
      </div>
      </div>
    </div>
  );
};

export default RestaurantUpload;
