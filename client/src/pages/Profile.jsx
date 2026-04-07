import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import {
  ClipboardList,
  User,
  CreditCard,
  Bell,
  Store,
  Sun,
  Moon,
  LogOut
} from 'lucide-react';

/**
 * Profile Page
 * Displays user profile and account settings
 * Features: Dark mode toggle, account editing, order history
 */
const Profile = () => {
  const navigate = useNavigate();
  const { user, logout, updateUser } = useAuth();
  const { isDarkMode, toggleDarkMode } = useTheme();
  const [isEditing, setIsEditing] = useState(false);
  const [editForm, setEditForm] = useState({
    name: user?.name || '',
    email: user?.email || '',
    phone: user?.phone || '',
    dietary: user?.dietary || 'None'
  });

  const handleSaveChanges = () => {
    updateUser({
      name: editForm.name,
      phone: editForm.phone,
      dietary: editForm.dietary
    });
    setIsEditing(false);
  };

  // Menu options with Lucide icons
  const options = [
    { name: 'Order History', icon: ClipboardList, action: () => navigate('/orders') },
    { name: 'Restaurant Upload', icon: Store, action: () => navigate('/restaurant-upload') },
    { name: 'Account Details', icon: User, action: () => setIsEditing(true) },
    { name: 'Payment Methods', icon: CreditCard },
    { name: 'Notifications', icon: Bell }
  ];

  return (
    <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto relative w-full flex md:flex-row flex-col ${isDarkMode ? 'bg-gray-900' : 'bg-gray-50'}`}>

      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 w-full flex flex-col">
        {/* Header Profile Section */}
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} px-6 md:px-8 pt-10 pb-8 flex flex-col items-center border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} rounded-b-3xl shadow-sm z-10 relative`}>
        <div className={`w-24 h-24 rounded-full overflow-hidden mb-4 border-4 flex items-center justify-center shadow-md font-bold text-4xl ${isDarkMode ? 'bg-green-700 border-green-900 text-white' : 'bg-green-100 border-green-50 text-green-600'}`}>
          {user?.name?.charAt(0).toUpperCase()}
        </div>
        <h1 className={`text-2xl font-bold capitalize ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
          {user?.name || 'Demo User'}
        </h1>
        <p className={`mt-1 ${isDarkMode ? 'text-gray-400' : 'text-gray-500'} font-medium`}>
          {user?.email || 'demo.user@example.com'}
        </p>
        
        {/* Dark Mode Toggle */}
        <button
          onClick={toggleDarkMode}
          className={`mt-6 px-4 py-3 rounded-full font-medium transition-colors flex items-center gap-2 ${
            isDarkMode 
              ? 'bg-gray-700 text-yellow-400 hover:bg-gray-600' 
              : 'bg-gray-200 text-gray-700 hover:bg-gray-300'
          }`}
        >
          {isDarkMode ? (
            <>
              <Sun size={20} /> Light Mode
            </>
          ) : (
            <>
              <Moon size={20} /> Dark Mode
            </>
          )}
        </button>
      </div>

      {/* Options List */}
      <div className={`px-4 py-6`}>
        <div className={`${isDarkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-sm border ${isDarkMode ? 'border-gray-700' : 'border-gray-100'} overflow-hidden`}>
          {options.map((option, index) => (
            <button 
              key={option.name}
              onClick={() => option.action && option.action()}
              className={`w-full flex items-center justify-between px-6 py-5 ${isDarkMode ? 'bg-gray-800 hover:bg-gray-700' : 'bg-white hover:bg-gray-50'} transition-colors ${
                index !== options.length - 1 ? `border-b ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}` : ''
              }`}
            >
              <div className="flex items-center gap-4">
                <option.icon size={24} className={isDarkMode ? 'text-green-400' : 'text-green-600'} />
                <span className={`font-bold ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  {option.name}
                </span>
              </div>
              <svg className={`w-5 h-5 ${isDarkMode ? 'text-gray-600' : 'text-gray-400'}`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 5l7 7-7 7" />
              </svg>
            </button>
          ))}
        </div>
      </div>

      {/* Logout Button */}
      <div className="px-4">
        <button
          onClick={() => {
            logout();
            navigate('/');
          }}
          className="w-full bg-red-600 text-white font-bold py-3 px-6 rounded-xl shadow-md hover:bg-red-700 transition-colors flex items-center justify-center gap-2"
        >
          <LogOut size={20} />
          Logout
        </button>
      </div>

      {/* Edit Modal */}
      {isEditing && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-end">
          <div className={`w-full max-w-md rounded-t-3xl p-6 animate-[slideUp_0.3s_ease-out] ${isDarkMode ? 'bg-gray-800' : 'bg-white'}`}>
            <div className="w-12 h-1.5 bg-gray-400 rounded-full mx-auto mb-6"></div>
            
            <h2 className={`text-2xl font-bold mb-6 ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
              Edit Profile
            </h2>

            <div className="space-y-4">
              {/* Name */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Full Name
                </label>
                <input
                  type="text"
                  value={editForm.name}
                  onChange={(e) => setEditForm({ ...editForm, name: e.target.value })}
                  className={`w-full px-4 py-3 rounded-lg border outline-none focus:ring-2 focus:ring-green-500 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-200 text-gray-800'}`}
                />
              </div>

              {/* Email (read-only) */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Email
                </label>
                <input
                  type="email"
                  value={editForm.email}
                  disabled
                  className={`w-full px-4 py-3 rounded-lg border outline-none opacity-60 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-200 text-gray-800'}`}
                />
              </div>

              {/* Phone */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Phone
                </label>
                <input
                  type="tel"
                  value={editForm.phone}
                  onChange={(e) => setEditForm({ ...editForm, phone: e.target.value })}
                  className={`w-full px-4 py-3 rounded-lg border outline-none focus:ring-2 focus:ring-green-500 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-200 text-gray-800'}`}
                />
              </div>

              {/* Dietary Preference */}
              <div>
                <label className={`block text-sm font-bold mb-2 ${isDarkMode ? 'text-gray-300' : 'text-gray-700'}`}>
                  Dietary Preference
                </label>
                <select
                  value={editForm.dietary}
                  onChange={(e) => setEditForm({ ...editForm, dietary: e.target.value })}
                  className={`w-full px-4 py-3 rounded-lg border outline-none focus:ring-2 focus:ring-green-500 ${isDarkMode ? 'bg-gray-700 border-gray-600 text-white' : 'bg-gray-100 border-gray-200 text-gray-800'}`}
                >
                  <option value="None">None</option>
                  <option value="Vegetarian">Vegetarian</option>
                  <option value="Vegan">Vegan</option>
                  <option value="Halal">Halal</option>
                </select>
              </div>
            </div>

            <div className="flex gap-4 mt-8">
              <button
                onClick={() => setIsEditing(false)}
                className={`flex-1 py-3 font-bold rounded-lg transition-colors ${isDarkMode ? 'bg-gray-700 text-gray-300 hover:bg-gray-600' : 'bg-gray-200 text-gray-700 hover:bg-gray-300'}`}
              >
                Cancel
              </button>
              <button
                onClick={handleSaveChanges}
                className="flex-1 py-3 bg-green-600 text-white font-bold rounded-lg hover:bg-green-700 transition-colors"
              >
                Save Changes
              </button>
            </div>
          </div>
        </div>
      )}
      </div>
    </div>
  );
};

export default Profile;
