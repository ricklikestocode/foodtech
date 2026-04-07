import React, { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ImpactProvider } from './context/ImpactContext';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import LoginNew from './pages/LoginNew';
import OTPVerifyNew from './pages/OTPVerifyNew';
import LocationNew from './pages/LocationNew';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Favorites from './pages/Favorites';
import Profile from './pages/Profile';
import Orders from './pages/Orders';
import RestaurantDetails from './pages/RestaurantDetails';
import Cart from './pages/Cart';
import OrderSuccess from './pages/OrderSuccess';
import RestaurantUpload from './pages/RestaurantUpload';

/**
 * ProtectedRoute Component
 * Redirects to login if user is not authenticated
 */
const ProtectedRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

/**
 * LocationRequiredRoute Component
 * Ensures user has set location before accessing home
 */
const LocationRequiredRoute = ({ children }) => {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/" replace />;
  }

  return children;
};

function AppContent() {
  return (
    <Routes>
      {/* Auth Routes */}
      <Route path="/" element={<LoginNew />} />
      <Route path="/login" element={<LoginNew />} />
      <Route path="/verify" element={<OTPVerifyNew />} />

      {/* Location Setup */}
      <Route
        path="/location"
        element={
          <ProtectedRoute>
            <LocationNew />
          </ProtectedRoute>
        }
      />

      {/* Main App Routes */}
      <Route
        path="/home"
        element={
          <LocationRequiredRoute>
            <Home />
          </LocationRequiredRoute>
        }
      />
      <Route
        path="/browse"
        element={
          <ProtectedRoute>
            <Browse />
          </ProtectedRoute>
        }
      />
      <Route
        path="/favorites"
        element={
          <ProtectedRoute>
            <Favorites />
          </ProtectedRoute>
        }
      />
      <Route
        path="/profile"
        element={
          <ProtectedRoute>
            <Profile />
          </ProtectedRoute>
        }
      />
      <Route
        path="/orders"
        element={
          <ProtectedRoute>
            <Orders />
          </ProtectedRoute>
        }
      />
      <Route
        path="/restaurant/:id"
        element={
          <ProtectedRoute>
            <RestaurantDetails />
          </ProtectedRoute>
        }
      />
      <Route
        path="/cart"
        element={
          <ProtectedRoute>
            <Cart />
          </ProtectedRoute>
        }
      />
      <Route
        path="/order-success"
        element={
          <ProtectedRoute>
            <OrderSuccess />
          </ProtectedRoute>
        }
      />
      <Route
        path="/restaurant-upload"
        element={
          <ProtectedRoute>
            <RestaurantUpload />
          </ProtectedRoute>
        }
      />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

function App() {
  return (
    <ErrorBoundary>
      <BrowserRouter>
        <CartProvider>
          <FavoritesProvider>
            <ThemeProvider>
              <ToastProvider>
                <ImpactProvider>
                  <Toast />
                  <AppContent />
                </ImpactProvider>
              </ToastProvider>
            </ThemeProvider>
          </FavoritesProvider>
        </CartProvider>
      </BrowserRouter>
    </ErrorBoundary>
  );
}

export default App;
