import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { getGrievancesAPI, deleteGrievanceAPI } from '../services/api';
import { useAuth } from '../context/AuthContext';
import GrievanceForm from '../components/GrievanceForm';
import GrievanceCard from '../components/GrievanceCard';
import Spinner from '../components/Spinner';
import Iridescence from '../components/Iridescence';
import GlareHover from '../components/GlareHover';

const BACKGROUND_COLOR = [0.5, 0.6, 0.8];

const DashboardPage = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [grievances, setGrievances] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [error, setError] = useState('');
  const [activeTab, setActiveTab] = useState('list'); // 'list' | 'new'

  const [isLightMode, setIsLightMode] = useState(() => {
    return localStorage.getItem('theme') === 'light';
  });

  useEffect(() => {
    if (isLightMode) {
      document.body.classList.add('light-mode');
      localStorage.setItem('theme', 'light');
    } else {
      document.body.classList.remove('light-mode');
      localStorage.setItem('theme', 'dark');
    }
  }, [isLightMode]);

  // Debounce search input
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 400);
    return () => clearTimeout(timer);
  }, [searchQuery]);

  // Fetch grievances whenever debounced search changes
  const fetchGrievances = useCallback(async (search = '') => {
    setLoading(true);
    setError('');
    try {
      const res = await getGrievancesAPI(search);
      setGrievances(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load grievances.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchGrievances(debouncedSearch);
  }, [debouncedSearch, fetchGrievances]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const handleGrievanceCreated = (newGrievance) => {
    setGrievances((prev) => [newGrievance, ...prev]);
    setActiveTab('list');
  };

  const handleGrievanceUpdated = (updatedGrievance) => {
    setGrievances((prev) =>
      prev.map((g) => (g._id === updatedGrievance._id ? updatedGrievance : g))
    );
  };

  const handleGrievanceDeleted = async (id) => {
    await deleteGrievanceAPI(id);
    setGrievances((prev) => prev.filter((g) => g._id !== id));
  };

  // Stats
  const totalCount = grievances.length;
  const pendingCount = grievances.filter((g) => g.status === 'Pending').length;
  const resolvedCount = grievances.filter((g) => g.status === 'Resolved').length;

  return (
    <div className="relative min-h-screen bg-slate-950 overflow-x-hidden">
      <div className={`fixed inset-0 z-0 pointer-events-none transition-opacity duration-500 ${isLightMode ? 'opacity-50' : 'opacity-40'}`}>
        <Iridescence
          color={BACKGROUND_COLOR}
          mouseReact={false}
          amplitude={0.1}
          speed={0.4}
        />
      </div>
      <div className="relative z-10 flex flex-col min-h-screen">
      {/* ── Top Navigation Bar ── */}
      <nav className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg shadow-lg shadow-indigo-500/20">
                🎓
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-slate-100 text-base leading-none">Student Grievance</h1>
                <p className="text-sm text-slate-500 leading-none mt-1">Management System</p>
              </div>
            </div>

            {/* User Info & Logout */}
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-base font-medium text-slate-200">{user?.name}</span>
                <span className="text-sm text-slate-500">{user?.email}</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-sm font-bold text-white shadow-md">
                {user?.name?.charAt(0)?.toUpperCase() || 'S'}
              </div>
              <button
                onClick={() => setIsLightMode(!isLightMode)}
                className="btn-secondary text-sm p-1.5 flex items-center justify-center w-8 h-8 rounded-lg transition-transform hover:scale-105"
                title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
              >
                {isLightMode ? '🌙' : '☀️'}
              </button>
              <button
                id="logout-btn"
                onClick={handleLogout}
                className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 hover:border-red-500/50 transition-colors group"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-red-500 group-hover:text-red-600">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                Logout
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Stats Row ── */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          {[
            { label: 'Total', value: totalCount, color: 'from-indigo-500 to-blue-600', icon: '📋' },
            { label: 'Pending', value: pendingCount, color: 'from-amber-500 to-orange-600', icon: '⏳' },
            { label: 'Resolved', value: resolvedCount, color: 'from-emerald-500 to-teal-600', icon: '✅' },
          ].map(({ label, value, color, icon }) => (
            <GlareHover
              key={label}
              className="glass-card p-4 animate-fade-in"
              glareColor="#ffffff"
              glareOpacity={0.2}
              glareAngle={-30}
              glareSize={300}
              transitionDuration={800}
            >
              <div className="flex items-center gap-4 w-full">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-lg shadow-lg flex-shrink-0`}>
                  {icon}
                </div>
                <div>
                  <p className="text-3xl font-bold text-slate-100">{value}</p>
                  <p className="text-sm text-slate-400">{label}</p>
                </div>
              </div>
            </GlareHover>
          ))}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* ── Left: Submit Form ── */}
          <div className="lg:col-span-1">
            <GrievanceForm onGrievanceCreated={handleGrievanceCreated} />
          </div>

          {/* ── Right: Grievances List ── */}
          <div className="lg:col-span-2 flex flex-col gap-5">
            {/* Search Bar */}
            <div className="glass-card p-4">
              <div className="flex items-center gap-3">
                <div className="flex-1 relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
                  <input
                    id="search-grievances"
                    type="text"
                    className="input-field pl-9"
                    placeholder="Search grievances by title..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                  />
                </div>
                {searchQuery && (
                  <button
                    id="clear-search-btn"
                    className="btn-secondary text-xs py-2 px-3 flex-shrink-0"
                    onClick={() => setSearchQuery('')}
                  >
                    Clear
                  </button>
                )}
              </div>
            </div>

            {/* Grievances Header */}
            <div className="flex items-center justify-between">
              <h2 className="font-bold text-slate-100">
                {searchQuery ? `Results for "${searchQuery}"` : 'My Grievances'}
                <span className="ml-2 text-sm font-normal text-slate-500">({totalCount})</span>
              </h2>
            </div>

            {/* Content Area */}
            {error && (
              <div className="alert-error">⚠ {error}</div>
            )}

            {loading ? (
              <div className="flex flex-col items-center justify-center py-16 gap-3">
                <Spinner size="lg" />
                <p className="text-slate-400 text-sm">Loading grievances...</p>
              </div>
            ) : grievances.length === 0 ? (
              <div className="glass-card p-12 flex flex-col items-center gap-3 text-center animate-fade-in">
                <div className="text-5xl">
                  {searchQuery ? '🔍' : '📭'}
                </div>
                <h3 className="font-semibold text-slate-300 mt-2">
                  {searchQuery ? 'No results found' : 'No grievances yet'}
                </h3>
                <p className="text-slate-500 text-sm max-w-xs">
                  {searchQuery
                    ? `No grievances match "${searchQuery}". Try a different keyword.`
                    : 'Submit your first grievance using the form on the left.'}
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {grievances.map((grievance) => (
                  <GrievanceCard
                    key={grievance._id}
                    grievance={grievance}
                    onUpdate={handleGrievanceUpdated}
                    onDelete={handleGrievanceDeleted}
                  />
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
      </div>
    </div>
  );
};

export default DashboardPage;
