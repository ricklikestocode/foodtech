import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { IS_DEMO_MODE } from '../services/firebase';
import { Apple, ArrowRight, Loader, Mail, Phone, ShieldCheck, Sparkles } from 'lucide-react';

const LoginNew = () => {
  const navigate = useNavigate();
  const {
    login,
    signup,
    loginGoogle,
    loginApple,
    sendPhoneOtp,
    confirmPhoneOtp
  } = useAuth();

  const [authMode, setAuthMode] = useState('phone');
  const [emailMode, setEmailMode] = useState('login');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [otp, setOtp] = useState('');
  const [demoOtp, setDemoOtp] = useState('');
  const [otpCountdown, setOtpCountdown] = useState(0);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [password2, setPassword2] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [otpRequested, setOtpRequested] = useState(false);

  useEffect(() => {
    if (otpCountdown <= 0) {
      return undefined;
    }

    const timer = setTimeout(() => {
      setOtpCountdown((currentValue) => Math.max(currentValue - 1, 0));
    }, 1000);

    return () => clearTimeout(timer);
  }, [otpCountdown]);

  const resetMessages = () => {
    setError('');
    setSuccess('');
  };

  const handleEmailLogin = async (event) => {
    event.preventDefault();
    resetMessages();
    setLoading(true);

    if (!email || !password) {
      setError('Email and password required');
      setLoading(false);
      return;
    }

    try {
      const result = await login(email, password);
      if (result.success) {
        setSuccess('Login successful. Redirecting...');
        setTimeout(() => navigate('/location', { replace: true }), 700);
      } else {
        setError(result.error || 'Login failed');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  const handleSignup = async (event) => {
    event.preventDefault();
    resetMessages();
    setLoading(true);

    if (!name || !email || !password || !password2) {
      setError('All fields required');
      setLoading(false);
      return;
    }

    if (password !== password2) {
      setError('Passwords do not match');
      setLoading(false);
      return;
    }

    try {
      const result = await signup(email, password, name);
      if (result.success) {
        setSuccess('Account created. Redirecting...');
        setTimeout(() => navigate('/location', { replace: true }), 700);
      } else {
        setError(result.error || 'Signup failed');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  const handleRequestOtp = async (event) => {
    event.preventDefault();
    resetMessages();
    setLoading(true);

    if (!phoneNumber.trim()) {
      setError('Phone number required');
      setLoading(false);
      return;
    }

    try {
      const result = await sendPhoneOtp(phoneNumber);
      if (result.success) {
        setOtpRequested(true);
        setDemoOtp(result.code || '');
        setOtp('');
        setOtpCountdown(45);
        setSuccess(result.message || 'OTP sent');
      } else {
        setError(result.error || 'Failed to send OTP');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  const handleVerifyOtp = async (event) => {
    event.preventDefault();
    resetMessages();
    setLoading(true);

    if (!phoneNumber.trim() || !otp.trim()) {
      setError('Phone number and OTP are required');
      setLoading(false);
      return;
    }

    try {
      const result = await confirmPhoneOtp(phoneNumber, otp);
      if (result.success) {
        setSuccess('Phone verified. Redirecting...');
        setTimeout(() => navigate('/location', { replace: true }), 700);
      } else {
        setError(result.error || 'Invalid OTP');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  const handleGoogleLogin = async () => {
    resetMessages();
    setLoading(true);

    try {
      const result = await loginGoogle();
      if (result.success) {
        setSuccess('Google sign-in completed. Redirecting...');
        setTimeout(() => navigate('/location', { replace: true }), 500);
      } else {
        setError(result.error || 'Google sign-in failed');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  const handleAppleLogin = async () => {
    resetMessages();
    setLoading(true);

    try {
      const result = await loginApple();
      if (result.success) {
        setSuccess('Apple sign-in completed. Redirecting...');
        setTimeout(() => navigate('/location', { replace: true }), 500);
      } else {
        setError(result.error || 'Apple sign-in failed');
      }
    } catch (err) {
      setError(err.message);
    }

    setLoading(false);
  };

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#e8ece4] text-slate-900">
      <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,_rgba(34,197,94,0.12),_transparent_30%),radial-gradient(circle_at_bottom,_rgba(251,191,36,0.10),_transparent_28%),linear-gradient(180deg,_#eef2ea_0%,_#dde3d6_100%)]" />
      <div className="absolute left-1/2 top-8 h-56 w-56 -translate-x-1/2 rounded-full bg-white/35 blur-3xl" />

      <div className="relative mx-auto flex min-h-screen w-full max-w-[560px] items-center px-4 py-8 sm:px-6">
        <div className="w-full rounded-[2rem] border border-white/70 bg-white/85 p-4 shadow-[0_30px_90px_-35px_rgba(15,23,42,0.3)] backdrop-blur-sm sm:p-6">
          <div className="flex items-center justify-between px-1 pb-4 text-[11px] font-semibold uppercase tracking-[0.22em] text-slate-500">
            <span>FoodHub</span>
            <span>{IS_DEMO_MODE ? 'Demo' : 'Live'}</span>
          </div>

          <div className="space-y-4">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50 px-3 py-1.5 text-[11px] font-bold uppercase tracking-[0.18em] text-emerald-700">
              <Sparkles size={14} />
              Login simulator
            </div>

            <div className="space-y-3">
              <h1 className="text-3xl font-black leading-tight tracking-tight text-slate-950">
                Sign in to FoodHub.
              </h1>
              <p className="text-sm leading-6 text-slate-600">
                This screen is built for a phone-sized experience without showing a device frame. Use phone OTP, email, Google, or Apple.
              </p>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                onClick={() => setAuthMode('phone')}
                className={`rounded-2xl border px-3 py-3 text-left transition ${authMode === 'phone' ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
              >
                <Phone size={16} />
                <div className="mt-1 text-[11px] font-semibold">Phone</div>
              </button>

              <button
                type="button"
                onClick={() => setAuthMode('email')}
                className={`rounded-2xl border px-3 py-3 text-left transition ${authMode === 'email' ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
              >
                <Mail size={16} />
                <div className="mt-1 text-[11px] font-semibold">Email</div>
              </button>

              <button
                type="button"
                onClick={() => setAuthMode('social')}
                className={`rounded-2xl border px-3 py-3 text-left transition ${authMode === 'social' ? 'border-emerald-500 bg-emerald-50 text-emerald-800 shadow-sm' : 'border-slate-200 bg-white text-slate-600 hover:border-slate-300'}`}
              >
                <ShieldCheck size={16} />
                <div className="mt-1 text-[11px] font-semibold">Social</div>
              </button>
            </div>

            <div className="rounded-2xl bg-[#f3f8f1] p-3 text-[11px] leading-5 text-slate-600">
              Google and Apple complete immediately after account selection. Phone sign-in uses OTP.
            </div>

            {error && (
              <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <strong className="font-semibold">Error:</strong> {error}
              </div>
            )}

            {success && (
              <div className="rounded-2xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
                <strong className="font-semibold">Success:</strong> {success}
              </div>
            )}

            <div className="rounded-[1.5rem] border border-slate-200 bg-white p-4 shadow-sm">
              {authMode === 'phone' && (
                <form onSubmit={otpRequested ? handleVerifyOtp : handleRequestOtp} className="space-y-4">
                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">Phone number</label>
                    <input
                      type="tel"
                      value={phoneNumber}
                      onChange={(event) => setPhoneNumber(event.target.value)}
                      placeholder="+1 555 123 4567"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-400"
                    />
                  </div>

                  <div>
                    <label className="mb-2 block text-sm font-semibold text-slate-700">OTP code</label>
                    <input
                      type="text"
                      inputMode="numeric"
                      value={otp}
                      onChange={(event) => setOtp(event.target.value)}
                      placeholder="Enter 6-digit code"
                      className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-400"
                    />
                  </div>

                  {IS_DEMO_MODE && demoOtp && (
                    <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-800">
                      Demo OTP: <span className="font-mono font-bold tracking-[0.2em]">{demoOtp}</span>
                    </div>
                  )}

                  <button
                    type="submit"
                    disabled={loading}
                    className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
                  >
                    {loading ? <Loader size={18} className="animate-spin" /> : otpRequested ? 'Verify OTP' : 'Send OTP'}
                    {!loading && <ArrowRight size={18} />}
                  </button>

                  <button
                    type="button"
                    onClick={handleRequestOtp}
                    disabled={loading || otpCountdown > 0}
                    className="w-full rounded-2xl border border-slate-200 bg-white px-4 py-3 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    {otpCountdown > 0 ? `Resend available in ${otpCountdown}s` : 'Resend OTP'}
                  </button>
                </form>
              )}

              {authMode === 'email' && (
                <>
                  <div className="mb-4 flex rounded-2xl bg-slate-100 p-1">
                    <button
                      type="button"
                      onClick={() => setEmailMode('login')}
                      className={`flex-1 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${emailMode === 'login' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'}`}
                    >
                      Login
                    </button>
                    <button
                      type="button"
                      onClick={() => setEmailMode('signup')}
                      className={`flex-1 rounded-2xl px-4 py-2.5 text-sm font-semibold transition ${emailMode === 'signup' ? 'bg-white text-slate-950 shadow-sm' : 'text-slate-500'}`}
                    >
                      Sign Up
                    </button>
                  </div>

                  <form onSubmit={emailMode === 'login' ? handleEmailLogin : handleSignup} className="space-y-4">
                    {emailMode === 'signup' && (
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">Full name</label>
                        <input
                          type="text"
                          value={name}
                          onChange={(event) => setName(event.target.value)}
                          placeholder="Your name"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-400"
                        />
                      </div>
                    )}

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">Email</label>
                      <input
                        type="email"
                        value={email}
                        onChange={(event) => setEmail(event.target.value)}
                        placeholder="name@example.com"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-400"
                      />
                    </div>

                    <div>
                      <label className="mb-2 block text-sm font-semibold text-slate-700">Password</label>
                      <input
                        type="password"
                        value={password}
                        onChange={(event) => setPassword(event.target.value)}
                        placeholder="••••••••"
                        className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-400"
                      />
                    </div>

                    {emailMode === 'signup' && (
                      <div>
                        <label className="mb-2 block text-sm font-semibold text-slate-700">Confirm password</label>
                        <input
                          type="password"
                          value={password2}
                          onChange={(event) => setPassword2(event.target.value)}
                          placeholder="••••••••"
                          className="w-full rounded-2xl border border-slate-200 bg-slate-50 px-4 py-3 text-slate-900 outline-none transition focus:border-emerald-400"
                        />
                      </div>
                    )}

                    <button
                      type="submit"
                      disabled={loading}
                      className="flex w-full items-center justify-center gap-2 rounded-2xl bg-emerald-600 px-4 py-3.5 font-semibold text-white transition hover:bg-emerald-500 disabled:cursor-not-allowed disabled:bg-emerald-300"
                    >
                      {loading ? <Loader size={18} className="animate-spin" /> : emailMode === 'login' ? 'Login' : 'Create account'}
                      {!loading && <ArrowRight size={18} />}
                    </button>
                  </form>
                </>
              )}

              {authMode === 'social' && (
                <div className="space-y-4">
                  <button
                    type="button"
                    onClick={handleGoogleLogin}
                    disabled={loading}
                    className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-white px-4 py-3.5 font-semibold text-slate-950 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-slate-950 text-white">G</span>
                      Continue with Google
                    </span>
                    {loading ? <Loader size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                  </button>

                  <button
                    type="button"
                    onClick={handleAppleLogin}
                    disabled={loading}
                    className="flex w-full items-center justify-between rounded-2xl border border-slate-200 bg-slate-950 px-4 py-3.5 font-semibold text-white transition hover:bg-slate-800 disabled:cursor-not-allowed disabled:opacity-70"
                  >
                    <span className="flex items-center gap-3">
                      <span className="grid h-10 w-10 place-items-center rounded-full bg-white text-black">
                        <Apple size={18} />
                      </span>
                      Continue with Apple
                    </span>
                    {loading ? <Loader size={18} className="animate-spin" /> : <ArrowRight size={18} />}
                  </button>
                </div>
              )}
            </div>

            <div className="rounded-2xl bg-slate-100 px-4 py-3 text-[11px] leading-5 text-slate-500">
              {IS_DEMO_MODE ? 'Demo mode is active. Credentials are stored locally for the simulator.' : 'Production Firebase config detected. Social and email login use real authentication.'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default LoginNew;
