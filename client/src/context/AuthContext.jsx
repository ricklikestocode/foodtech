import { createContext, useContext, useState, useEffect } from "react";
import { 
  registerWithEmail, 
  loginWithEmail, 
  loginWithGoogle, 
  loginWithApple,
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

  // Monitor Firebase Auth State
  useEffect(() => {
    const unsubscribe = onAuthStateChange((firebaseUser) => {
      if (firebaseUser) {
        // User is signed in
        const userData = {
          uid: firebaseUser.uid,
          email: firebaseUser.email,
          name: firebaseUser.displayName || firebaseUser.email.split('@')[0],
          photoURL: firebaseUser.photoURL,
          emailVerified: firebaseUser.emailVerified,
          loginMethod: firebaseUser.providerData[0]?.providerId || 'email'
        };
        setUser(userData);
        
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
        setAuthStep('verified');
        return { success: true };
      } else {
        const errorMessage = getErrorMessage(result.code);
        setError(errorMessage);
        return { success: false, error: errorMessage };
      }
    } catch (err) {
      // Apple OAuth may fail on some browsers - this is OK
      const errorMessage = getErrorMessage(result?.code || 'unknown');
      setError(errorMessage);
      return { success: false, error: errorMessage };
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
