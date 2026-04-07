import { createContext, useContext, useState, useEffect } from "react";
import { 
  registerWithEmail, 
  loginWithEmail, 
  loginWithGoogle, 
  loginWithApple,
  requestPhoneOtp,
  verifyPhoneOtp,
  logout as firebaseLogout,
  onAuthStateChange,
  resendVerificationEmail
} from "../services/firebase";

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [authStep, setAuthStep] = useState('login'); // login, signup, verify

  const applyUser = (authUser) => {
    if (!authUser) {
      setUser(null);
      return;
    }

    setUser({
      uid: authUser.uid,
      email: authUser.email,
      name: authUser.displayName || authUser.name || authUser.phoneNumber || (authUser.email ? authUser.email.split('@')[0] : 'Guest'),
      photoURL: authUser.photoURL || null,
      phoneNumber: authUser.phoneNumber || null,
      emailVerified: !!authUser.emailVerified,
      loginMethod: authUser.providerData?.[0]?.providerId || authUser.loginMethod || 'email'
    });
  };

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChange((firebaseUser) => {
      if (firebaseUser) {
        applyUser(firebaseUser);
        
        // Set auth step based on verification
        if (firebaseUser.emailVerified || firebaseUser.email === null) {
          setAuthStep('verified');
        } else if (firebaseUser.email) {
          setAuthStep('verify');
        }
      } else {
        // User is logged out
        setUser(null);
        setAuthStep('login');
      }
      setLoading(false);
    });

    return () => unsubscribe();
  }, []);

  /**
   * Email/Password Registration
   */
  const signup = async (email, password, displayName) => {
    setError(null);
    setLoading(true);
    try {
      const result = await registerWithEmail(email, password, displayName);
      
      if (result.success) {
        if (result.user) {
          applyUser(result.user);
        }
        setAuthStep('verify');
        return { success: true, message: result.message };
      } else {
        const errorMessage = getErrorMessage(result.code);
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Email/Password Login
   */
  const login = async (email, password = null) => {
    setError(null);
    setLoading(true);
    try {
      const result = await loginWithEmail(email, password);
      
      if (result.success) {
        if (result.user) {
          applyUser(result.user);
        }
        if (!result.emailVerified) {
          setAuthStep('verify');
          return { 
            success: true, 
            warning: 'Please verify your email first'
          };
        } else {
          setAuthStep('verified');
          return { success: true };
        }
      } else {
        const errorMessage = getErrorMessage(result.code);
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Google OAuth Login
   */
  const loginGoogle = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await loginWithGoogle();
      
      if (result.success) {
        if (result.user) {
          applyUser(result.user);
        }
        setAuthStep('verified');
        return { success: true };
      } else {
        const errorMessage = getErrorMessage(result.code);
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Apple OAuth Login
   */
  const loginApple = async () => {
    setError(null);
    setLoading(true);
    try {
      const result = await loginWithApple();
      
      if (result.success) {
        if (result.user) {
          applyUser(result.user);
        }
        setAuthStep('verified');
        return { success: true };
      } else {
        const errorMessage = getErrorMessage(result.code);
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err) {
      const errorMessage = getErrorMessage(err?.code || 'unknown');
      setError(errorMessage);
      return { success: false, error: errorMessage };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Phone OTP Request
   */
  const sendPhoneOtp = async (phoneNumber) => {
    setError(null);
    setLoading(true);
    try {
      const result = await requestPhoneOtp(phoneNumber);

      if (result.success) {
        return { success: true, code: result.code, message: result.message };
      }

      setError(result.error);
      return { success: false, error: result.error };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Phone OTP Verification
   */
  const confirmPhoneOtp = async (phoneNumber, code) => {
    setError(null);
    setLoading(true);
    try {
      const result = await verifyPhoneOtp(phoneNumber, code);

      if (result.success) {
        if (result.user) {
          applyUser(result.user);
        }
        setAuthStep('verified');
        return { success: true };
      }

      setError(result.error);
      return { success: false, error: result.error };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    } finally {
      setLoading(false);
    }
  };

  /**
   * Logout
   */
  const logout = async () => {
    setError(null);
    try {
      await firebaseLogout();
      setUser(null);
      setAuthStep('login');
      return { success: true };
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  /**
   * Resend Verification Email
   */
  const resendVerification = async () => {
    setError(null);
    try {
      const result = await resendVerificationEmail();
      return result;
    } catch (err) {
      setError(err.message);
      return { success: false, error: err.message };
    }
  };

  return (
    <AuthContext.Provider 
      value={{ 
        user, 
        loading, 
        error, 
        authStep,
        signup,
        login,
        loginGoogle,
        loginApple,
        sendPhoneOtp,
        confirmPhoneOtp,
        logout,
        resendVerification
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth must be used within AuthProvider");
  }
  return context;
};

/**
 * Convert Firebase error codes to user-friendly messages
 */
function getErrorMessage(code) {
  const errorMap = {
    'auth/email-already-in-use': 'Email already registered',
    'auth/weak-password': 'Password must be at least 6 characters',
    'auth/invalid-email': 'Invalid email address',
    'auth/user-not-found': 'No account found with this email',
    'auth/wrong-password': 'Incorrect password',
    'auth/too-many-requests': 'Too many failed attempts. Please try again later',
    'auth/operation-not-allowed': 'Operation not allowed',
    'auth/account-exists-with-different-credential': 'Account exists with different login method',
    'auth/popup-blocked': 'Login popup was blocked. Please allow popups',
    'auth/popup-closed-by-user': 'Login cancelled',
    'auth/cancelled-popup-request': 'Login cancelled'
  };

  return errorMap[code] || 'Authentication failed. Please try again';
}
