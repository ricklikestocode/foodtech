import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const OTPVerify = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  
  const [step, setStep] = useState('email'); // 'email' | 'sent'
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const handleSendLink = async (e) => {
    e.preventDefault();
    if (!email || !email.includes('@')) {
      setError('Please enter a valid email');
      return;
    }
    
    setError('');
    setIsLoading(true);
    
    // Simulate sending magic link (Here you would call Firebase sendSignInLinkToEmail)
    setTimeout(() => {
      setIsLoading(false);
      setStep('sent');
    }, 1500);
  };

  const handleSimulateLogin = async () => {
    setIsLoading(true);
    try {
      // Calls the AuthContext login function which sets user and localStorage
      const result = await login(email, 'demo123');
      if (result.success) {
        setIsLoading(false);
        navigate('/location');
      } else {
        setError(result.error || 'Failed to login. Please try again.');
        setIsLoading(false);
      }
    } catch (err) {
      setError('Failed to login. Please try again.');
      setIsLoading(false);
    }
  };

  return (
    <div className="flex flex-col min-h-screen bg-white px-6 pt-20 max-w-md mx-auto w-full relative">
      <h1 className="text-3xl font-bold text-gray-800 mb-2">
        {step === 'email' ? 'What\'s your email?' : 'Check your email'}
      </h1>
      <p className="text-gray-500 mb-10 text-lg">
        {step === 'email' 
          ? 'We\'ll verify your account with a secure link.' 
          : `We've sent a secure login link to ${email}`}
      </p>

      {step === 'email' && (
        <form onSubmit={handleSendLink} className="flex flex-col items-center w-full">
          <input 
            type="email" 
            placeholder="Enter your email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="w-full text-xl font-medium border-b-2 border-gray-300 focus:border-green-600 outline-none py-4 mb-2 transition-colors"
          />
          {error && <p className="text-red-500 text-sm self-start mb-4">{error}</p>}
          {(!error) && <div className="h-6 mb-4"></div>}
          
          <button 
            type="submit"
            disabled={isLoading}
            className="w-full bg-green-600 text-white py-4 rounded-xl font-semibold hover:bg-green-700 transition-colors shadow-md text-lg mb-6 flex justify-center items-center h-14"
          >
            {isLoading ? (
              <svg className="animate-spin h-6 w-6 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
              </svg>
            ) : (
              'Send Magic Link'
            )}
          </button>
        </form>
      )}

      {step === 'sent' && (
        <div className="flex flex-col items-center w-full">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mb-8">
            <svg className="w-10 h-10 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
            </svg>
          </div>
          
          <p className="text-center text-gray-600 mb-8 font-medium">
            Click the link in the email we just sent you to securely log in.
          </p>

          {/* This button is specifically for the DEMO to simulate user receiving/clicking email link */}
          <div className="w-full mt-4 flex flex-col gap-4 p-4 bg-yellow-50 rounded-xl border border-yellow-200">
            <p className="text-xs text-yellow-800 font-bold uppercase tracking-wide text-center">Demo Action</p>
            <button 
              onClick={handleSimulateLogin}
              disabled={isLoading}
              className="w-full bg-black text-white py-3 rounded-xl font-semibold hover:bg-gray-800 transition-colors shadow-md flex justify-center items-center h-12"
            >
              {isLoading ? (
                <svg className="animate-spin h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                </svg>
              ) : (
                'Simulate Email Click'
              )}
            </button>
          </div>
          
          <button 
            onClick={() => setStep('email')}
            className="mt-6 text-green-600 font-medium hover:text-green-800 transition-colors"
          >
            Use a different email
          </button>
        </div>
      )}
    </div>
  );
};

export default OTPVerify;
