import React, { useState, useEffect, useRef } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Loader2, UserPlus } from 'lucide-react';
import AuthLayout from '../layouts/AuthLayout.jsx';
import { useAuth } from '../context/AuthContext.jsx';
import { useToast } from '../context/ToastContext.jsx';
import { animatePageEntrance } from '../animations/gsapHelpers.js';

export default function RegisterPage() {
  const { register, bootstrapInfo } = useAuth();
  const { addToast } = useToast();
  const navigate = useNavigate();
  const rootRef = useRef(null);

  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [role, setRole] = useState(bootstrapInfo?.canClaimFirstAdmin ? 'admin' : 'student');
  const [department, setDepartment] = useState('Web & Mobile App');
  const [campusId, setCampusId] = useState('');
  const [adminPasscode, setAdminPasscode] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => animatePageEntrance(rootRef.current), []);

  const showAdminOption = !bootstrapInfo?.hasAdmin || bootstrapInfo?.passcodeConfigured;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!name.trim() || !email.trim() || password.length < 6) {
      setError('Please enter your name, a valid email, and a password of at least 6 characters.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await register({
        name: name.trim(),
        email: email.trim(),
        password,
        role,
        department: department.trim(),
        campusId: campusId.trim(),
        adminPasscode: role === 'admin' ? adminPasscode : '',
      });

      addToast({
        title: 'Account Created',
        message: `Welcome to Saylani Mass IT Hub, ${user.name}.`,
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
        title="Create Campus Account"
        subtitle="Join Saylani Mass IT Hub to manage campus items, complaints, and events."
      >
        <form onSubmit={handleSubmit} className="space-y-4" data-gsap="hero">
          {error && (
            <div className="p-3 rounded-lg bg-rose-50 border border-rose-200 text-xs font-medium text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label htmlFor="reg-name" className="block text-xs font-medium text-slate-700 mb-1.5">
              Full Name *
            </label>
            <input
              id="reg-name"
              type="text"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ayesha Khan"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-medium text-slate-700 mb-1.5">
              Email Address *
            </label>
            <input
              id="reg-email"
              type="email"
              required
              autoComplete="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="ayesha@saylani.edu.pk"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
            <div>
              <label htmlFor="reg-role" className="block text-xs font-medium text-slate-700 mb-1.5">
                Campus Role
              </label>
              <select
                id="reg-role"
                value={role}
                onChange={(e) => setRole(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              >
                <option value="student">Student</option>
                <option value="staff">Staff</option>
                {showAdminOption && <option value="admin">Admin</option>}
              </select>
            </div>
            <div>
              <label htmlFor="reg-id" className="block text-xs font-medium text-slate-700 mb-1.5">
                Roll / Staff ID
              </label>
              <input
                id="reg-id"
                type="text"
                value={campusId}
                onChange={(e) => setCampusId(e.target.value)}
                placeholder="SMIT-2026-041"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>
          </div>

          <div>
            <label htmlFor="reg-dept" className="block text-xs font-medium text-slate-700 mb-1.5">
              Program / Department
            </label>
            <input
              id="reg-dept"
              type="text"
              value={department}
              onChange={(e) => setDepartment(e.target.value)}
              placeholder="Web & Mobile App"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          {role === 'admin' && bootstrapInfo?.passcodeConfigured && (
            <div>
              <label htmlFor="reg-passcode" className="block text-xs font-medium text-slate-700 mb-1.5">
                Admin Setup Passcode *
              </label>
              <input
                id="reg-passcode"
                type="password"
                required
                value={adminPasscode}
                onChange={(e) => setAdminPasscode(e.target.value)}
                placeholder="Enter server admin passcode"
                className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
              />
            </div>
          )}

          {role === 'admin' && bootstrapInfo?.canClaimFirstAdmin && (
            <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 text-xs text-slate-700">
              You are claiming the initial Campus Admin account. Subsequent signups will default to Student or Staff.
            </div>
          )}

          <div>
            <label htmlFor="reg-password" className="block text-xs font-medium text-slate-700 mb-1.5">
              Password (min 6 characters) *
            </label>
            <input
              id="reg-password"
              type="password"
              required
              minLength={6}
              autoComplete="new-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="Create a strong password"
              className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-[#0057a8]/20 focus:border-[#0057a8]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 py-2.5 px-4 rounded-lg bg-[#66b032] text-white text-sm font-medium hover:bg-[#579929] disabled:opacity-60 transition-colors cursor-pointer"
          >
            {submitting ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <UserPlus className="w-4 h-4" />
            )}
            <span>{submitting ? 'Creating account...' : 'Create account'}</span>
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already registered?{' '}
          <Link to="/login" className="font-semibold text-[#0057a8] hover:underline">
            Sign in
          </Link>
        </p>
      </AuthLayout>
    </div>
  );
}
