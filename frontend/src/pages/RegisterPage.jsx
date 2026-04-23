import React, { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { registerAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Grainient from '../components/Grainient';

const RegisterPage = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [formData, setFormData] = useState({ name: '', email: '', password: '' });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!formData.name.trim() || !formData.email.trim() || !formData.password) {
      setError('All fields are required.');
      return;
    }
    if (formData.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }

    setLoading(true);
    try {
      const res = await registerAPI(formData);
      const { token, ...userData } = res.data;
      login(userData, token);
      navigate('/dashboard');
    } catch (err) {
      setError(err.response?.data?.message || 'Registration failed. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-slate-950 font-montserrat">
      <Grainient />
      <div className="auth-card relative z-10">
        {/* Logo / Title */}
        <div className="text-center mb-8">
          <div className="w-16 h-16 mx-auto mb-4 rounded-2xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-3xl shadow-xl shadow-indigo-500/30">
            🎓
          </div>
          <h1 className="text-2xl font-bold text-indigo-950">Create Account</h1>
          <p className="text-purple-800 font-medium text-sm mt-1">Join the Grievance Management System</p>
        </div>

        {error && (
          <div className="alert-error mb-5">
            <span>⚠</span>
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="flex flex-col gap-4" noValidate>
          <div>
            <label htmlFor="reg-name" className="block text-xs font-semibold text-indigo-900 mb-1.5 tracking-wide uppercase">
              Full Name
            </label>
            <input
              id="reg-name"
              name="name"
              type="text"
              className="auth-input"
              placeholder="John Doe"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
            />
          </div>

          <div>
            <label htmlFor="reg-email" className="block text-xs font-semibold text-indigo-900 mb-1.5 tracking-wide uppercase">
              Email Address
            </label>
            <input
              id="reg-email"
              name="email"
              type="email"
              className="auth-input"
              placeholder="john@university.edu"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
            />
          </div>

          <div>
            <label htmlFor="reg-password" className="block text-xs font-semibold text-indigo-900 mb-1.5 tracking-wide uppercase">
              Password
            </label>
            <input
              id="reg-password"
              name="password"
              type="password"
              className="auth-input"
              placeholder="Minimum 6 characters"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              required
            />
          </div>

          <button
            id="register-submit-btn"
            type="submit"
            className="btn-primary flex items-center justify-center gap-2 mt-2"
            disabled={loading}
          >
            {loading ? <Spinner size="sm" /> : null}
            {loading ? 'Creating Account...' : 'Create Account'}
          </button>
        </form>

        <p className="text-center text-sm font-medium text-purple-800 mt-6">
          Already have an account?{' '}
          <Link to="/login" className="text-indigo-600 hover:text-indigo-700 font-medium transition-colors">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
