import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import BottomNav from '../components/BottomNav';
import { useTheme } from '../context/ThemeContext';

const Orders = () => {
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();
  const [orders, setOrders] = useState([]);
  const [filter, setFilter] = useState('all');
  const stickyHeaderStyle = { top: 'var(--app-navbar-height, 72px)' };
  const stickyTabsStyle = { top: 'calc(var(--app-navbar-height, 72px) + 4rem)' };

  useEffect(() => {
    // Load orders from localStorage
    const savedOrders = localStorage.getItem('orders');
    if (savedOrders) {
      setOrders(JSON.parse(savedOrders));
    }
  }, []);

  const getStatusColor = (status) => {
    switch (status) {
      case 'delivered':
        return 'bg-green-100 text-green-800';
      case 'cancelled':
        return 'bg-red-100 text-red-800';
      case 'pending':
        return 'bg-yellow-100 text-yellow-800';
      default:
        return 'bg-blue-100 text-blue-800';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'delivered':
        return 'D';
      case 'cancelled':
        return 'X';
      case 'pending':
        return 'P';
      default:
        return '→';
    }
  };

  const filteredOrders = filter === 'all' 
    ? orders 
    : orders.filter(order => order.status === filter);

  return (
    <div className={`min-h-screen md:pb-8 max-w-md md:max-w-full mx-auto relative w-full bg-white flex md:flex-row flex-col`}>

      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 w-full flex flex-col">
        {/* Header */}
        <div style={stickyHeaderStyle} className={`bg-gradient-to-r from-green-50 to-green-100 px-6 md:px-8 py-6 border-b border-green-200 sticky z-[500] isolate flex items-center gap-4`}>
          <button
            onClick={() => navigate(-1)}
            className={`p-2 hover:bg-green-200 rounded-lg transition-colors`}
          >
            <svg className={`w-6 h-6 text-green-700`} fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className={`text-2xl md:text-3xl font-bold text-green-800`}>Order History</h1>
        </div>

        {/* Filter Tabs */}
        <div style={stickyTabsStyle} className={`px-4 md:px-8 py-4 flex gap-2 overflow-x-auto bg-white sticky z-[490] isolate border-b border-green-100`}>
          {['all', 'pending', 'delivered', 'cancelled'].map(status => (
            <button
              key={status}
              onClick={() => setFilter(status)}
              className={`px-4 py-2 rounded-full font-medium whitespace-nowrap transition-all ${
                filter === status
                  ? 'bg-green-600 text-white shadow-md'
                  : 'bg-green-50 text-green-700 border border-green-200'
              }`}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </button>
          ))}
        </div>

        {/* Orders List */}
        <div className={`px-4 md:px-8 py-6 space-y-4 bg-white flex-1`}>
        {filteredOrders.length === 0 ? (
          <div className={`flex flex-col items-center justify-center py-16 text-center`}>
            <h2 className={`text-lg font-bold mb-2 text-gray-800`}>
              No {filter === 'all' ? 'orders' : filter} orders yet
            </h2>
            <p className={`text-sm mb-6 text-gray-500`}>
              Start by ordering your favorite food!
            </p>
            <button
              onClick={() => navigate('/home')}
              className="bg-green-600 text-white font-bold py-3 px-8 rounded-full hover:bg-green-700 transition-colors shadow-md"
            >
              Start Ordering
            </button>
          </div>
        ) : (
          filteredOrders.map(order => (
            <div
              key={order.id}
              className={`p-4 rounded-xl border ${
                isDarkMode
                  ? 'bg-gray-800 border-gray-700'
                  : 'bg-white border-gray-100'
              } shadow-sm hover:shadow-md transition-shadow`}
            >
              <div className="flex justify-between items-start mb-3">
                <div>
                  <h3 className={`font-bold text-lg ${isDarkMode ? 'text-white' : 'text-gray-800'}`}>
                    {order.restaurant}
                  </h3>
                  <p className={`text-sm ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    Order #{order.id}
                  </p>
                </div>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(order.status)}`}>
                  {getStatusIcon(order.status)} {order.status}
                </span>
              </div>

              <div className={`py-3 border-y ${isDarkMode ? 'border-gray-700' : 'border-gray-100'}`}>
                {order.items?.map((item, idx) => (
                  <p key={idx} className={`text-sm ${isDarkMode ? 'text-gray-300' : 'text-gray-600'}`}>
                    {item.quantity}x {item.name}
                  </p>
                ))}
              </div>

              {order.trackingMode === 'simulated' && order.status === 'pending' && (
                <div className={`mt-3 p-3 rounded-xl border ${isDarkMode ? 'bg-blue-900/20 border-blue-800' : 'bg-blue-50 border-blue-100'}`}>
                  <p className={`text-xs font-semibold ${isDarkMode ? 'text-blue-200' : 'text-blue-800'}`}>
                    Simulated GPS: {order.trackingStage || 'Courier on the way'}
                  </p>
                  <div className={`mt-2 h-1.5 rounded-full overflow-hidden ${isDarkMode ? 'bg-blue-950' : 'bg-blue-100'}`}>
                    <div
                      className="h-full bg-blue-500 transition-all duration-500"
                      style={{ width: `${Math.max(0, Math.min(100, order.trackingProgress || 0))}%` }}
                    />
                  </div>
                  {order.trackingPosition?.lat && order.trackingPosition?.lng && (
                    <p className={`text-[11px] mt-2 ${isDarkMode ? 'text-blue-300' : 'text-blue-700'}`}>
                      {order.trackingPosition.lat.toFixed(5)}, {order.trackingPosition.lng.toFixed(5)}
                    </p>
                  )}
                </div>
              )}

              <div className="mt-3 flex justify-between items-center">
                <div>
                  <p className={`text-xs ${isDarkMode ? 'text-gray-400' : 'text-gray-500'}`}>
                    {new Date(order.date).toLocaleDateString()}
                  </p>
                  <p className={`font-bold text-green-600 text-lg`}>${order.total}</p>
                </div>
                <button
                  onClick={() => navigate('/home')}
                  className="bg-green-100 text-green-700 px-3 py-2 rounded-lg font-medium text-sm hover:bg-green-200 transition-colors"
                >
                  Reorder
                </button>
              </div>
            </div>
          ))
        )}
        </div>
      </div>
    </div>
  );
};

export default Orders;
