import React, { useContext } from 'react';
import { useNavigate } from 'react-router-dom';
import { CartContext } from '../context/CartContext';
import BottomNav from '../components/BottomNav';

const Cart = () => {
  const navigate = useNavigate();
  const { cartItems, removeFromCart, updateQuantity, calculateTotal, clearCart } = useContext(CartContext);
  const stickyHeaderStyle = { top: 'var(--app-navbar-height, 72px)' };

  const handlePlaceOrder = () => {
    if (cartItems.length > 0) {
      const orderPayload = {
        id: Math.floor(Math.random() * 100000),
        date: new Date().toISOString(),
        restaurant: cartItems.length > 1 ? 'Multiple Restaurants' : (cartItems[0]?.name || 'Restaurant'),
        items: cartItems,
        total: calculateTotal(),
        status: 'pending'
      };

      navigate('/order-success', { state: { orderPayload } });
      clearCart();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 md:pb-8 max-w-md md:max-w-full mx-auto relative w-full flex md:flex-row flex-col">

      {/* Sidebar for Desktop */}
      <div className="hidden md:flex md:flex-col md:w-64 md:fixed md:left-0 md:top-0 md:h-screen md:bg-white md:border-r md:border-gray-200 md:p-6 md:overflow-y-auto">
        <h1 className="text-2xl font-bold text-gray-900 mb-8">FoodTech</h1>
        <BottomNav isSidebar={true} />
      </div>

      {/* Main Content Area */}
      <div className="flex-1 md:ml-64 w-full flex flex-col">
        {/* Header */}
        <div style={stickyHeaderStyle} className="px-6 py-6 border-b border-gray-100 sticky bg-white z-[500] isolate flex items-center gap-4">
          <button
            onClick={() => navigate(-1)}
            className="p-2 hover:bg-gray-100 rounded-lg transition-colors"
          >
            <svg className="w-6 h-6 text-gray-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M15 19l-7-7 7-7" />
            </svg>
          </button>
          <h1 className="text-2xl md:text-3xl font-bold text-gray-800">Your Cart</h1>
        </div>

        {/* Cart Content - Responsive Layout */}
        {cartItems.length === 0 ? (
        <div className="flex flex-col justify-center items-center h-[60vh] px-6 text-center">
          <div className="w-24 h-24 bg-gray-50 rounded-full flex items-center justify-center mb-6 shadow-inner">
            <span className="text-5xl font-bold text-gray-700">Cart</span>
          </div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">Your cart is empty</h2>
          <p className="text-gray-500 font-medium mb-6">
            Add your favorite restaurants to get started!
          </p>
          <button
            onClick={() => navigate('/home')}
            className="bg-green-600 text-white font-bold py-3 px-8 rounded-full shadow-md hover:bg-green-700 transition-colors"
          >
            Start Shopping
          </button>
        </div>
      ) : (
        <div className="flex-1 md:flex md:flex-row gap-8 md:p-8">
          {/* Items List */}
          <div className="flex-1 p-4 md:p-0 space-y-3">
            <h2 className="text-lg font-semibold text-gray-700 md:mb-6">Order Items</h2>
            {cartItems.map(item => (
              <div
                key={item.id}
                className="bg-white rounded-xl p-4 shadow-sm border border-gray-100 flex items-center gap-4"
              >
                <img
                  src={item.image}
                  alt={item.name}
                  className="w-20 h-20 object-cover rounded-lg"
                />
                <div className="flex-1">
                  <h3 className="font-bold text-gray-800">{item.name}</h3>
                  <p className="text-sm text-gray-500 mt-1">{item.category}</p>
                  <p className="text-lg font-bold text-green-600 mt-1">{item.price}</p>
                </div>

                {/* Quantity Controls */}
                <div className="flex items-center gap-2 bg-gray-100 rounded-lg p-2">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="w-6 h-6 bg-gray-300 text-gray-700 rounded font-bold text-sm hover:bg-gray-400 transition-colors"
                  >
                    −
                  </button>
                  <span className="w-6 text-center font-bold text-gray-800">{item.quantity}</span>
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="w-6 h-6 bg-gray-300 text-gray-700 rounded font-bold text-sm hover:bg-gray-400 transition-colors"
                  >
                    +
                  </button>
                </div>

                {/* Remove Button */}
                <button
                  onClick={() => removeFromCart(item.id)}
                  className="p-2 hover:bg-red-50 rounded-lg transition-colors"
                >
                  <svg className="w-5 h-5 text-red-500" fill="currentColor" viewBox="0 0 20 20">
                    <path fillRule="evenodd" d="M9 2a1 1 0 00-.894.553L7.382 4H4a1 1 0 000 2v10a2 2 0 002 2h8a2 2 0 002-2V6a1 1 0 100-2h-3.382l-.724-1.447A1 1 0 0011 2H9zM7 8a1 1 0 012 0v6a1 1 0 11-2 0V8zm5-1a1 1 0 00-1 1v6a1 1 0 102 0V8a1 1 0 00-1-1z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            ))}
          </div>

          {/* Summary Card */}
          <div className="md:w-80 sticky bottom-0 md:sticky md:top-24 bg-white border-t md:border-l md:border-t-0 border-gray-200 p-6 md:shadow-lg md:rounded-xl shadow-lg md:h-max">
            <h2 className="text-lg font-semibold text-gray-700 mb-6">Order Summary</h2>
            <div className="space-y-3 mb-4">
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Subtotal</span>
                <span className="font-bold text-gray-800">${calculateTotal()}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-gray-600 font-medium">Delivery</span>
                <span className="font-bold text-gray-800">$0.00</span>
              </div>
              <div className="border-t border-gray-200 pt-3 flex justify-between items-center">
                <span className="text-lg font-bold text-gray-800">Total</span>
                <span className="text-2xl font-bold text-green-600">${calculateTotal()}</span>
              </div>
            </div>

            <button
              onClick={handlePlaceOrder}
              className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-full shadow-md hover:bg-green-700 transition-all duration-300 hover:shadow-lg active:scale-95"
            >
              Place Order
            </button>
          </div>
        </div>
      )}

      </div>
    </div>
  );
};

export default Cart;
