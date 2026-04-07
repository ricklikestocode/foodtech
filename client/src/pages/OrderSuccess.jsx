import React, { useEffect, useMemo, useRef, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useContext } from 'react';
import { CartContext } from '../context/CartContext';
import { useTheme } from '../context/ThemeContext';

const OrderSuccess = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { cartItems, calculateTotal } = useContext(CartContext);
  const { isDarkMode } = useTheme();
  const generatedOrderId = Math.floor(Math.random() * 100000);

  const orderData = useMemo(() => {
    if (location.state?.orderPayload) {
      return location.state.orderPayload;
    }

    return {
      id: generatedOrderId,
      date: new Date().toISOString(),
      restaurant: 'Multiple Restaurants',
      items: cartItems,
      total: calculateTotal(),
      status: 'pending'
    };
  }, [location.state, generatedOrderId, cartItems, calculateTotal]);

  const destination = { lat: 40.73061, lng: -73.935242 };
  const source = { lat: 40.7128, lng: -74.0060 };

  const [progress, setProgress] = useState(12);
  const [simulatedPosition, setSimulatedPosition] = useState(source);
  const hasStoredOrder = useRef(false);

  const calculateInterpolatedPoint = (pct) => {
    const ratio = Math.max(0, Math.min(100, pct)) / 100;
    return {
      lat: source.lat + (destination.lat - source.lat) * ratio,
      lng: source.lng + (destination.lng - source.lng) * ratio
    };
  };

  const trackingStage = useMemo(() => {
    if (progress < 25) return 'Order confirmed';
    if (progress < 50) return 'Restaurant preparing food';
    if (progress < 85) return 'Courier on the way';
    if (progress < 100) return 'Near your location';
    return 'Delivered';
  }, [progress]);

  const etaMinutes = Math.max(1, Math.ceil((100 - progress) / 8));

  const simulatedDirectionUrl = useMemo(() => {
    const origin = `${simulatedPosition.lat},${simulatedPosition.lng}`;
    const dest = `${destination.lat},${destination.lng}`;
    return `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(origin)}&destination=${encodeURIComponent(dest)}&travelmode=driving`;
  }, [simulatedPosition]);

  useEffect(() => {
    if (hasStoredOrder.current) {
      return;
    }

    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    orders.push({
      ...orderData,
      trackingMode: 'simulated',
      trackingPosition: source,
      status: 'pending'
    });
    localStorage.setItem('orders', JSON.stringify(orders));
    hasStoredOrder.current = true;

    return undefined;
  }, [orderData]);

  useEffect(() => {
    const tracker = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 100) {
          return 100;
        }

        const next = Math.min(100, prev + Math.floor(Math.random() * 10) + 6);
        setSimulatedPosition(calculateInterpolatedPoint(next));
        return next;
      });
    }, 2200);

    return () => clearInterval(tracker);
  }, []);

  useEffect(() => {
    const orders = JSON.parse(localStorage.getItem('orders') || '[]');
    const updatedOrders = orders.map((order) => {
      if (order.id !== orderData.id) {
        return order;
      }

      return {
        ...order,
        status: progress >= 100 ? 'delivered' : 'pending',
        trackingMode: 'simulated',
        trackingProgress: progress,
        trackingPosition: simulatedPosition,
        trackingStage
      };
    });
    localStorage.setItem('orders', JSON.stringify(updatedOrders));
  }, [orderData.id, progress, simulatedPosition, trackingStage]);

  useEffect(() => {
    // Auto redirect to home after a short tracking preview
    const timer = setTimeout(() => {
      navigate('/home');
    }, 15000);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <div className={`min-h-screen min-w-full flex flex-col items-center justify-center px-6 py-8 max-w-md mx-auto relative w-full bg-gradient-to-b from-white to-green-50`}>
      {/* Success Icon */}
      <div className="mb-8 animate-bounce">
        <div className={`w-24 h-24 rounded-full flex items-center justify-center shadow-lg bg-green-100 border-4 border-green-600`}>
          <svg className="w-12 h-12 text-green-600" fill="currentColor" viewBox="0 0 20 20">
            <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z" clipRule="evenodd" />
          </svg>
        </div>
      </div>

      {/* Success Message */}
      <h1 className={`text-3xl font-bold text-center mb-3 text-green-800`}>
        Order Placed Successfully!
      </h1>

      <p className={`text-center font-medium mb-8 max-w-xs text-gray-600`}>
        Your delicious food is being prepared. You'll receive it shortly!
      </p>

      {/* Order Details Card */}
      <div className={`rounded-2xl px-6 py-8 w-full shadow-md border-2 border-green-200 mb-8 bg-white`}>
        <div className="text-center space-y-4">
          <div>
            <p className={`text-sm uppercase tracking-wide font-semibold text-gray-500`}>Order ID</p>
            <p className={`text-2xl font-bold mt-1 text-green-700`}>#ORD{orderData.id}</p>
          </div>
          <div className={`border-t border-green-200 pt-4`}>
            <p className={`text-sm uppercase tracking-wide font-semibold text-gray-500`}>Estimated Delivery</p>
            <p className={`text-lg font-bold mt-1 text-green-600`}>
              {progress >= 100 ? 'Delivered' : `${etaMinutes} min`}
            </p>
          </div>
        </div>
      </div>

      {/* Simulated GPS Tracking */}
      <div className="rounded-2xl px-5 py-5 w-full shadow-md border border-blue-200 mb-8 bg-blue-50">
        <div className="flex items-center justify-between mb-3">
          <h2 className="text-base font-bold text-blue-900">GPS Tracking (Simulated)</h2>
          <span className="text-[11px] font-semibold px-2 py-1 rounded-full bg-blue-100 text-blue-700">
            Demo mode
          </span>
        </div>

        <p className="text-sm font-semibold text-blue-800 mb-2">{trackingStage}</p>

        <div className="w-full h-2 rounded-full bg-blue-100 overflow-hidden mb-3">
          <div
            className="h-full bg-gradient-to-r from-blue-500 to-green-500 transition-all duration-700"
            style={{ width: `${progress}%` }}
          />
        </div>

        <div className="grid grid-cols-2 gap-2 text-xs mb-4">
          <div className="rounded-lg bg-white px-3 py-2 border border-blue-100">
            <p className="text-gray-500">Progress</p>
            <p className="font-bold text-gray-800">{progress}%</p>
          </div>
          <div className="rounded-lg bg-white px-3 py-2 border border-blue-100">
            <p className="text-gray-500">ETA</p>
            <p className="font-bold text-gray-800">{progress >= 100 ? 'Arrived' : `${etaMinutes} min`}</p>
          </div>
          <div className="rounded-lg bg-white px-3 py-2 border border-blue-100 col-span-2">
            <p className="text-gray-500">Courier Coordinates (simulated)</p>
            <p className="font-bold text-gray-800">
              {simulatedPosition.lat.toFixed(5)}, {simulatedPosition.lng.toFixed(5)}
            </p>
          </div>
        </div>

        <a
          href={simulatedDirectionUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center w-full bg-blue-600 text-white font-semibold py-2.5 px-4 rounded-xl hover:bg-blue-700 transition-colors"
        >
          View Simulated Direction
        </a>
      </div>

      {/* Action Buttons */}
      <div className="w-full space-y-3">
        <button
          onClick={() => navigate('/home')}
          className="w-full bg-green-600 text-white font-bold py-4 px-6 rounded-full shadow-md hover:bg-green-700 transition-all duration-300 hover:shadow-lg active:scale-95"
        >
          Back to Home
        </button>
        <button
          onClick={() => navigate('/orders')}
          className={`w-full font-bold py-4 px-6 rounded-full transition-colors border-2 border-green-200 bg-green-50 text-green-700 hover:bg-green-100`}
        >
          View My Orders
        </button>
      </div>

      <style>{`
        @keyframes float {
          0%, 100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }
        .animate-bounce {
          animation: float 2s ease-in-out infinite;
        }
      `}</style>
    </div>
  );
};

export default OrderSuccess;
