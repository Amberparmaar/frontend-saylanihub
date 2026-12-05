import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, ArrowRight } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

export default function LoginPage() {
  const { login, bootstrapInfo } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => animatePageEntrance(rootRef.current), []);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (!email.trim() || !password) {
      setError('Please enter both your email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      addToast({
        title: `Welcome back, ${user.name}`,
        message: 'Signed in to Saylani Mass IT Hub.',
        type: 'success',
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div ref={rootRef}>
      <AuthLayout
        title="Sign in to Campus Hub"
        subtitle="Access Lost & Found, campus complaints, volunteer events, and live chat."
      >
        {bootstrapInfo?.canClaimFirstAdmin && (
          <div className="mb-5 p-3.5 rounded-xl bg-blue-50/70 border border-blue-200/80 text-xs text-slate-700 leading-relaxed">
            First-time setup: No campus admin account exists yet.{' '}
            <Link to="/register" className="font-semibold text-[#0057a8] hover:underline">
              Create the initial Admin account
            </Link>{' '}
            or register as a Student or Staff member.
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4" data-gsap="hero">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="login-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Email Address
            </label>
            <input
              id="login-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="name@saylani.edu.pk"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <label htmlFor="login-password" className="block text-xs font-medium text-slate-700 mb-1.5">
              Password
            </label>
            <input
              id="login-password"
              type="password"
              required
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Enter your password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#0057a8] text-white text-sm font-medium hover:bg-[#00468a] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <ArrowRight className="w-4 h-4" />
            )}
            <span>{submitting ? 'Signing in...' : 'Sign in'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          New to Saylani Mass IT Training?{' '}
          <Link to="/register" className="font-semibold text-[#66b032] hover:underline">
            Create an account
          </Link>
        </p>
      </AuthLayout>
    </div>
  );
}
