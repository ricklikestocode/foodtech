import React, { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import RestaurantService from '../services/restaurantService';
import { useTheme } from '../context/ThemeContext';

const RestaurantUpload = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  const [restaurants, setRestaurants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [form, setForm] = useState({
    restaurantId: '',
    name: '',
    description: '',
    price: '',
    quantity: 1,
    isLive: true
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
        isLive: Boolean(form.isLive)
      });

      setMessage('Food listing uploaded successfully. It is now live in backend database.');
      setForm((prev) => ({
        ...prev,
        name: '',
        description: '',
        price: '',
        quantity: 1,
        isLive: true
      }));
    } catch (submitErr) {
      setError(submitErr.message || 'Failed to upload food listing.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className={`min-h-screen pb-24 max-w-md mx-auto w-full ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>
      <div className={`sticky top-0 z-20 px-4 py-4 border-b ${isDarkMode ? 'bg-gray-900 border-gray-800' : 'bg-white border-gray-200'} flex items-center gap-3`}>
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

      <div className="p-4">
        {loading ? (
          <p className={isDarkMode ? 'text-gray-300' : 'text-gray-700'}>Loading restaurants...</p>
        ) : (
          <form onSubmit={handleSubmit} className={`rounded-2xl p-4 shadow-sm border ${isDarkMode ? 'bg-gray-800 border-gray-700' : 'bg-white border-gray-200'} space-y-4`}>
            <div>
              <label className={`block text-sm font-semibold mb-1 ${isDarkMode ? 'text-gray-200' : 'text-gray-700'}`}>Restaurant</label>
              <select
                value={form.restaurantId}
                onChange={(e) => onChange('restaurantId', e.target.value)}
                className={`w-full rounded-lg border px-3 py-2 ${isDarkMode ? 'bg-gray-900 border-gray-700 text-white' : 'bg-white border-gray-300 text-gray-800'}`}
              >
                {restaurants.map((restaurant) => (
                  <option key={restaurant.id} value={restaurant.id}>{restaurant.name}</option>
                ))}
              </select>
              {selectedRestaurant?.description && (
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
        )}
      </div>

      <BottomNav />
    </div>
  );
};

export default RestaurantUpload;
