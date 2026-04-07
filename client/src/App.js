import React, { useEffect, useMemo } from 'react';
import { BrowserRouter, Routes, Route, Navigate, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from './context/AuthContext';
import { CartProvider } from './context/CartContext';
import { FavoritesProvider } from './context/FavoritesContext';
import { ThemeProvider } from './context/ThemeContext';
import { ToastProvider } from './context/ToastContext';
import { ImpactProvider } from './context/ImpactContext';
import { useTheme } from './context/ThemeContext';
import Navbar from './components/Navbar';
import BottomNav from './components/BottomNav';
import Toast from './components/Toast';
import ErrorBoundary from './components/ErrorBoundary';

// Pages
import LoginNew from './pages/LoginNew';
import OTPVerifyNew from './pages/OTPVerifyNew';
import LocationNew from './pages/LocationNew';
import Home from './pages/Home';
import Browse from './pages/Browse';
import Household from './pages/Household';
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

const AUTH_ROUTES = new Set(['/', '/login', '/verify']);
const PRIMARY_ROUTES = new Set(['/home', '/browse', '/household', '/favorites', '/profile', '/orders', '/cart']);
const BOTTOM_NAV_ROUTES = new Set(['/home', '/browse', '/household', '/favorites', '/profile', '/orders', '/cart', '/restaurant-upload']);

function AppChrome({ children }) {
  const location = useLocation();
  const navigate = useNavigate();
  const { isDarkMode } = useTheme();

  useEffect(() => {
    document.documentElement.style.scrollBehavior = 'smooth';
    document.documentElement.style.overflowX = 'hidden';
    document.body.style.overflowX = 'hidden';

    return () => {
      document.documentElement.style.scrollBehavior = '';
      document.documentElement.style.overflowX = '';
      document.body.style.overflowX = '';
    };
  }, []);

  const title = useMemo(() => {
    if (location.pathname.startsWith('/restaurant/')) return 'Restaurant';
    const titles = {
      '/home': 'Discover',
      '/browse': 'Browse',
      '/household': 'Household',
      '/favorites': 'Favorites',
      '/profile': 'Profile',
      '/orders': 'Orders',
      '/cart': 'Cart',
      '/location': 'Location Setup',
      '/restaurant-upload': 'List Food'
    };
    return titles[location.pathname] || 'FoodHub';
  }, [location.pathname]);

  if (AUTH_ROUTES.has(location.pathname)) {
    return children;
  }

  const showBack = !PRIMARY_ROUTES.has(location.pathname);
  const showBottomNav = BOTTOM_NAV_ROUTES.has(location.pathname) || location.pathname.startsWith('/restaurant/');
  const mainStyle = showBottomNav
    ? { paddingBottom: 'calc(var(--app-bottom-nav-height, 70px) + env(safe-area-inset-bottom, 0px))' }
    : undefined;

  return (
    <div className="min-h-screen overflow-x-hidden bg-inherit isolate">
      <Navbar
        title={title}
        showBack={showBack}
        onBack={showBack ? () => navigate(-1) : null}
        isDarkMode={isDarkMode}
      />
      <main
        className="relative z-0 min-h-screen overflow-x-hidden pt-[var(--app-navbar-height,72px)]"
        style={mainStyle}
      >
        {children}
      </main>
      {showBottomNav && (
        <div className="md:hidden">
          <BottomNav />
        </div>
      )}
    </div>
  );
}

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
        path="/household"
        element={
          <ProtectedRoute>
            <Household />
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
                  <AppChrome>
                    <Toast />
                    <AppContent />
                  </AppChrome>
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
