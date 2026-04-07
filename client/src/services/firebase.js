import { initializeApp } from 'firebase/app';
import { 
  getAuth,
  signInWithEmailAndPassword,
  createUserWithEmailAndPassword,
  sendEmailVerification,
  signInWithPopup,
  GoogleAuthProvider,
  OAuthProvider,
  signOut,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
  updateProfile
} from 'firebase/auth';
import { getFirestore } from 'firebase/firestore';

/**
 * Firebase Configuration
 * 
 * To set up:
 * 1. Go to Firebase Console (https://console.firebase.google.com)
 * 2. Create a new project or select existing
 * 3. Enable Authentication > Email/Password, Google, Apple
 * 4. Copy your config from Project Settings
 * 5. Replace values below
 */
const firebaseConfig = {
  apiKey: process.env.REACT_APP_FIREBASE_API_KEY || "YOUR_API_KEY",
  authDomain: process.env.REACT_APP_FIREBASE_AUTH_DOMAIN || "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: process.env.REACT_APP_FIREBASE_PROJECT_ID || "YOUR_PROJECT_ID",
  storageBucket: process.env.REACT_APP_FIREBASE_STORAGE_BUCKET || "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "YOUR_MESSAGING_SENDER_ID",
  appId: process.env.REACT_APP_FIREBASE_APP_ID || "YOUR_APP_ID"
};

// Check if we're in demo mode (incomplete Firebase config)
const IS_DEMO_MODE = firebaseConfig.apiKey === "YOUR_API_KEY" || !firebaseConfig.apiKey || firebaseConfig.apiKey.includes("Demo");

// Simple in-memory mock user store for demo mode
let mockUserStore = {};

// Load persisted users from localStorage on startup
const loadPersistedUsers = () => {
  const persisted = localStorage.getItem('__demo_users__');
  if (persisted) {
    try {
      mockUserStore = JSON.parse(persisted);
    } catch (e) {
      mockUserStore = {};
    }
  }
};

// Save users to localStorage
const persistUsers = () => {
  localStorage.setItem('__demo_users__', JSON.stringify(mockUserStore));
};

// Initialize with demo users if in demo mode
const initializeDemoUsers = () => {
  loadPersistedUsers();
  // Add a demo account if none exist
  if (Object.keys(mockUserStore).length === 0) {
    mockUserStore['demo@example.com'] = {
      email: 'demo@example.com',
      password: 'demo123',
      displayName: 'Demo User',
      uid: 'demo_user_001'
    };
    persistUsers();
  }
};

// Getter for mock current user
const getMockCurrentUser = () => {
  const storedUser = localStorage.getItem('__demo_user__');
  return storedUser ? JSON.parse(storedUser) : null;
};

const getDemoPhoneOtpSession = () => {
  const storedSession = localStorage.getItem('__demo_phone_otp__');
  return storedSession ? JSON.parse(storedSession) : null;
};

const notifyDemoAuthState = (user) => {
  authStateCallbacks.forEach((callback) => {
    try {
      callback(user);
    } catch (error) {
      console.error('Demo auth callback failed:', error);
    }
  });
};

const persistDemoCurrentUser = (user) => {
  if (user) {
    localStorage.setItem('__demo_user__', JSON.stringify(user));
  } else {
    localStorage.removeItem('__demo_user__');
  }

  notifyDemoAuthState(user);
};

const normalizePhoneNumber = (value = '') => value.replace(/[\s()-]/g, '');

const generateDemoOtp = () => String(Math.floor(100000 + Math.random() * 900000));

let app, auth, db;
let authStateCallbacks = [];

if (!IS_DEMO_MODE) {
  // Initialize real Firebase
  try {
    app = initializeApp(firebaseConfig);
    auth = getAuth(app);
    db = getFirestore(app);

    // Set persistence to LOCAL (survives browser restart)
    setPersistence(auth, browserLocalPersistence).catch(error => {
      console.error('Failed to set persistence:', error);
    });
  } catch (error) {
    console.error('Firebase initialization error:', error);
    // Fall back to demo mode
  }
} else {
  console.warn('🎭 Demo Mode: Firebase not configured. Using mock authentication.');
  initializeDemoUsers(); // Load demo users on startup
}

let googleProvider, appleProvider;

if (!IS_DEMO_MODE) {
  // Auth Providers for real Firebase
  googleProvider = new GoogleAuthProvider();
  googleProvider.addScope('profile');
  googleProvider.addScope('email');

  appleProvider = new OAuthProvider('apple.com');
  appleProvider.addScope('email');
  appleProvider.addScope('name');
}

/**
 * ============================================
 * EMAIL/PASSWORD AUTHENTICATION
 * ============================================
 */

export const registerWithEmail = async (email, password, displayName) => {
  if (IS_DEMO_MODE) {
    // Mock registration in demo mode
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Check if user already exists
    if (mockUserStore[email]) {
      return {
        success: false,
        error: 'Email already registered',
        code: 'auth/email-already-in-use'
      };
    }
    
    const mockUser = {
      uid: 'demo_' + Math.random().toString(36).substr(2, 9),
      email,
      displayName: displayName || email.split('@')[0],
      emailVerified: true,
      photoURL: null
    };
    
    // Store with password for login verification
    mockUserStore[email] = { ...mockUser, password };
    persistUsers();
    persistDemoCurrentUser(mockUser);
    
    return { 
      success: true, 
      user: mockUser,
      message: 'Registration successful! Your email is auto-verified in demo mode'
    };
  }

  try {
    const userCredential = await createUserWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    // Set display name
    await updateProfile(user, {
      displayName: displayName || email.split('@')[0]
    });

    // Send verification email
    await sendEmailVerification(user);

    return {
      success: true,
      user,
      message: 'Check your email to verify your account'
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
};

export const loginWithEmail = async (email, password = null) => {
  if (IS_DEMO_MODE) {
    // Mock login in demo mode
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    // Load persisted users to check credentials
    loadPersistedUsers();
    
    // In demo mode, if no password provided, use demo password
    if (!password) {
      password = 'demo123'; // Default demo password
    }
    
    if (!mockUserStore[email] || mockUserStore[email].password !== password) {
      return {
        success: false,
        error: 'Invalid email or password',
        code: 'auth/invalid-credential'
      };
    }

    const mockUser = {
      uid: mockUserStore[email].uid,
      email: mockUserStore[email].email,
      displayName: mockUserStore[email].displayName,
      emailVerified: true,
      photoURL: mockUserStore[email].photoURL || null
    };
    
    persistDemoCurrentUser(mockUser);
    
    return {
      success: true,
      user: mockUser,
      emailVerified: true
    };
  }

  try {
    const userCredential = await signInWithEmailAndPassword(auth, email, password);
    const user = userCredential.user;

    if (!user.emailVerified) {
      console.warn('Email not verified');
    }

    return {
      success: true,
      user,
      emailVerified: user.emailVerified
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
};

/**
 * Send verification email
 */
export const resendVerificationEmail = async (user = null) => {
  if (IS_DEMO_MODE) {
    await new Promise(resolve => setTimeout(resolve, 800));
    return { success: true, message: 'Verification email sent! (Demo mode)' };
  }

  try {
    const currentUser = user || auth.currentUser;
    if (!currentUser) throw new Error('No user logged in');

    await sendEmailVerification(currentUser);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Google OAuth Login
 */
export const loginWithGoogle = async () => {
  if (IS_DEMO_MODE) {
    // Mock Google login in demo mode
    await new Promise(resolve => setTimeout(resolve, 1500));
    const mockUser = {
      uid: 'demo_google_' + Math.random().toString(36).substr(2, 9),
      email: 'demo@google.com',
      displayName: 'Demo User (Google)',
      emailVerified: true,
      photoURL: 'https://via.placeholder.com/150',
      providerData: [{ providerId: 'google.com' }]
    };
    persistDemoCurrentUser(mockUser);
    return {
      success: true,
      user: mockUser
    };
  }

  try {
    const result = await signInWithPopup(auth, googleProvider);
    return {
      success: true,
      user: result.user
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
};

/**
 * Apple OAuth Login
 */
export const loginWithApple = async () => {
  if (IS_DEMO_MODE) {
    // Mock Apple login in demo mode
    await new Promise(resolve => setTimeout(resolve, 1500));
    const mockUser = {
      uid: 'demo_apple_' + Math.random().toString(36).substr(2, 9),
      email: 'demo@apple.com',
      displayName: 'Demo User (Apple)',
      emailVerified: true,
      photoURL: 'https://via.placeholder.com/150',
      providerData: [{ providerId: 'apple.com' }]
    };
    persistDemoCurrentUser(mockUser);
    return {
      success: true,
      user: mockUser
    };
  }

  try {
    const result = await signInWithPopup(auth, appleProvider);
    return {
      success: true,
      user: result.user
    };
  } catch (error) {
    return {
      success: false,
      error: error.message,
      code: error.code
    };
  }
};

/**
 * Phone OTP Authentication
 */
export const requestPhoneOtp = async (phoneNumber) => {
  if (!IS_DEMO_MODE) {
    return {
      success: false,
      error: 'Phone OTP is available in demo mode only for this simulator'
    };
  }

  const normalizedPhone = normalizePhoneNumber(phoneNumber);

  if (!normalizedPhone) {
    return {
      success: false,
      error: 'Phone number is required'
    };
  }

  await new Promise(resolve => setTimeout(resolve, 900));

  const code = generateDemoOtp();
  const session = {
    phoneNumber: normalizedPhone,
    code,
    expiresAt: Date.now() + (5 * 60 * 1000)
  };

  localStorage.setItem('__demo_phone_otp__', JSON.stringify(session));

  return {
    success: true,
    phoneNumber: normalizedPhone,
    code,
    message: `OTP sent to ${normalizedPhone}`
  };
};

export const verifyPhoneOtp = async (phoneNumber, code) => {
  if (!IS_DEMO_MODE) {
    return {
      success: false,
      error: 'Phone OTP is available in demo mode only for this simulator'
    };
  }

  const normalizedPhone = normalizePhoneNumber(phoneNumber);
  const enteredCode = String(code || '').trim();
  const session = getDemoPhoneOtpSession();

  await new Promise(resolve => setTimeout(resolve, 900));

  if (!session || session.phoneNumber !== normalizedPhone) {
    return {
      success: false,
      error: 'Request a new OTP for this phone number'
    };
  }

  if (session.expiresAt < Date.now()) {
    localStorage.removeItem('__demo_phone_otp__');
    return {
      success: false,
      error: 'OTP has expired. Please request a new code'
    };
  }

  if (session.code !== enteredCode) {
    return {
      success: false,
      error: 'Incorrect OTP'
    };
  }

  const mockUser = {
    uid: 'demo_phone_' + Math.random().toString(36).substr(2, 9),
    phoneNumber: normalizedPhone,
    email: null,
    displayName: normalizedPhone,
    emailVerified: true,
    photoURL: null,
    providerData: [{ providerId: 'phone' }]
  };

  persistDemoCurrentUser(mockUser);
  localStorage.removeItem('__demo_phone_otp__');

  return {
    success: true,
    user: mockUser
  };
};

/**
 * Logout
 */
export const logout = async () => {
  if (IS_DEMO_MODE) {
    persistDemoCurrentUser(null);
    localStorage.removeItem('__demo_phone_otp__');
    return { success: true };
  }

  try {
    await signOut(auth);
    return { success: true };
  } catch (error) {
    return { success: false, error: error.message };
  }
};

/**
 * Auth State Observer
 * Add listener to track auth changes
 */
export const onAuthStateChange = (callback) => {
  if (IS_DEMO_MODE) {
    authStateCallbacks.push(callback);

    // In demo mode, manually check and call callback
    loadPersistedUsers(); // Load users from storage
    const storedUser = localStorage.getItem('__demo_user__');
    const currentUser = storedUser ? JSON.parse(storedUser) : null;
    
    // Initial call
    setTimeout(() => callback(currentUser), 100);
    
    // Listen for storage changes (for multi-tab support)
    const handleStorageChange = (e) => {
      if (e.key === '__demo_user__') {
        const updatedUser = e.newValue ? JSON.parse(e.newValue) : null;
        callback(updatedUser);
      }
    };
    
    window.addEventListener('storage', handleStorageChange);
    
    // Return unsubscribe function
    return () => {
      window.removeEventListener('storage', handleStorageChange);
      authStateCallbacks = authStateCallbacks.filter((registeredCallback) => registeredCallback !== callback);
    };
  }

  return onAuthStateChanged(auth, callback);
};

// Export auth and db (can be null in demo mode)
export { 
  IS_DEMO_MODE
};

export const getAuth_ = () => auth;
export const getDb = () => db;
