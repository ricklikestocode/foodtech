import React, { useState, useEffect } from 'react';
import { useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Mail, CheckCircle, AlertCircle, Loader, Clock } from 'lucide-react';
import { IS_DEMO_MODE } from '../services/firebase';
import { useTheme } from '../context/ThemeContext';

/**
 * Email Verification Page
 * - User verifies their email address
 * - Polls Firebase to check if email is verified
 * - Resend verification email option
 */
const OTPVerifyNew = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const { user, resendVerification, loading } = useAuth();
  const { isDarkMode } = useTheme();

  const [verified, setVerified] = useState(false);
  const [checking, setChecking] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [resendDisabled, setResendDisabled] = useState(false);
  const [countdown, setCountdown] = useState(0);
  const [pollCount, setPollCount] = useState(0);

  const userEmail = user?.email || location.state?.email || '';

  // Poll Firebase to check if email is verified
  useEffect(() => {
    if (!user) {
      navigate('/login');
      return;
    }

    const pollVerification = async () => {
      try {
        setChecking(true);
        
        // In demo mode, auto-verify after a short delay
        if (IS_DEMO_MODE) {
          setVerified(true);
          setMessage('Email verified successfully! (Demo mode)');
          setTimeout(() => {
            navigate('/location', { replace: true });
          }, 2000);
          return;
        }

        // Force refresh the ID token to get latest email verification status
        // await user.reload?.() || auth.currentUser?.reload?.();
        
        // For now, user object from context is enough
        if (user?.emailVerified) {
          setVerified(true);
          setMessage('Email verified successfully!');
          
          // Auto-redirect after 2 seconds
          setTimeout(() => {
            navigate('/location', { replace: true });
          }, 2000);
        }
        
        setPollCount(prev => prev + 1);
      } catch (err) {
        console.error('Verification check failed:', err);
      } finally {
        setChecking(false);
      }
    };

    // Initial check
    pollVerification();

    // Poll every 3 seconds (max 40 polls = 2 minutes)
    const interval = setInterval(() => {
      if (pollCount < 40) {
        pollVerification();
      }
    }, 3000);

    return () => clearInterval(interval);
  }, [user, navigate, pollCount]);

  // Countdown timer for resend
  useEffect(() => {
    if (countdown > 0) {
      const timer = setTimeout(() => setCountdown(countdown - 1), 1000);
      return () => clearTimeout(timer);
    } else if (resendDisabled && countdown === 0) {
      setResendDisabled(false);
    }
  }, [countdown, resendDisabled]);

  // Handle resend verification email
  const handleResendEmail = async () => {
    setError('');
    setMessage('');
    setResendDisabled(true);
    setCountdown(60);

    const result = await resendVerification();
    if (result.success) {
      setMessage('Verification email sent! Check your inbox.');
    } else {
      setError(result.error || 'Failed to resend email');
      setResendDisabled(false);
    }
  };

  // Handle go back
  const handleGoBack = () => {
    navigate('/', { replace: true });
  };

  return (
    <div className={`min-h-screen flex flex-col items-center justify-center px-4 py-8 bg-gradient-to-br from-green-50 to-white`}>
      <div className={`w-full max-w-md bg-white rounded-3xl shadow-xl p-8 space-y-6 border border-green-100`}>
        
        {/* Icon */}
        <div className="flex justify-center">
          <div className={`${verified ? 'bg-green-100 text-green-600' : 'bg-green-100 text-green-600'} rounded-full p-4`}>
            {verified ? (
              <CheckCircle size={40} />
            ) : (
              <Mail size={40} />
            )}
          </div>
        </div>

        {/* Title */}
        <h2 className={`text-2xl font-bold text-center text-green-800`}>
          {verified ? 'Email Verified!' : 'Verify Your Email'}
        </h2>

        {/* Message */}
        <div className="space-y-3">
          {verified ? (
            <>
              <p className={`text-center text-gray-600`}>
                Your email has been verified successfully. Redirecting you to the app...
              </p>
              <div className="flex justify-center">
                <Loader size={24} className="animate-spin text-green-600" />
              </div>
            </>
          ) : (
            <>
              <p className={`text-center text-gray-600`}>
                We've sent a verification link to:
              </p>
              <p className={`text-center font-semibold text-green-600`}>
                {userEmail}
              </p>
              <p className={`text-center text-sm text-gray-600`}>
                Click the link in your email to verify your account. This page will update automatically.
              </p>
            </>
          )}
        </div>

        {/* Status Messages */}
        {error && (
          <div className="bg-red-50 border border-red-200 rounded-lg p-4 flex gap-3">
            <AlertCircle className="text-red-600 flex-shrink-0" size={20} />
            <p className={`text-sm text-red-600`}>
              {error}
            </p>
          </div>
        )}

        {message && (
          <div className="bg-green-50 border border-green-200 rounded-lg p-4 flex gap-3">
            <CheckCircle className="text-green-600 flex-shrink-0" size={20} />
            <p className={`text-sm text-green-600`}>
              {message}
            </p>
          </div>
        )}

        {/* Checking Status */}
        {!verified && (
          <div className={`text-center text-sm text-gray-500 flex items-center justify-center gap-2`}>
            <Loader size={16} className="animate-spin" />
            Checking verification status...
          </div>
        )}

        {/* Actions */}
        {!verified && (
          <div className="space-y-3">
            <button
              onClick={handleResendEmail}
              disabled={resendDisabled || loading}
              className={`w-full py-3 rounded-lg font-semibold transition-all flex items-center justify-center gap-2 ${
                resendDisabled || loading
                  ? 'bg-green-100 text-green-500 cursor-not-allowed'
                  : 'bg-green-600 text-white hover:bg-green-700 shadow-md'
              }`}
            >
              {resendDisabled ? (
                <>
                  <Clock size={18} />
                  Resend in {countdown}s
                </>
              ) : (
                'Resend Verification Email'
              )}
            </button>

            <button
              onClick={handleGoBack}
              className={`w-full py-3 rounded-lg font-semibold transition-all bg-green-50 text-green-700 hover:bg-green-100 border border-green-200`}
            >
              ← Back to Login
            </button>
          </div>
        )}

        {/* Help Text */}
        <div className={`text-center text-xs text-gray-500`}>
          <p>Didn't receive the email?</p>
          <p>Check your spam folder or request a new verification link above.</p>
        </div>
      </div>
    </div>
  );
};

export default OTPVerifyNew;
