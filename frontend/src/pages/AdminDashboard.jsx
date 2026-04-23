import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  getAdminStatsAPI,
  getAdminGrievancesAPI,
  updateGrievanceStatusAPI,
  getAdminStudentsAPI,
} from '../services/api';
import { useAuth } from '../context/AuthContext';
import Spinner from '../components/Spinner';
import Iridescence from '../components/Iridescence';
import GlareHover from '../components/GlareHover';

const CATEGORIES = ['', 'Academic', 'Hostel', 'Transport', 'Other'];
const BACKGROUND_COLOR = [0.5, 0.6, 0.8];

const AdminDashboard = () => {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const [activeTab, setActiveTab] = useState('grievances'); // 'grievances' | 'students'
  const [stats, setStats] = useState(null);
  const [grievances, setGrievances] = useState([]);
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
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

  // Filters
  const [filterTitle, setFilterTitle] = useState('');
  const [filterStatus, setFilterStatus] = useState('');
  const [filterCategory, setFilterCategory] = useState('');
  const [debouncedTitle, setDebouncedTitle] = useState('');
  const [updatingId, setUpdatingId] = useState(null);

  // Debounce title filter
  useEffect(() => {
    const t = setTimeout(() => setDebouncedTitle(filterTitle), 400);
    return () => clearTimeout(t);
  }, [filterTitle]);

  // Load stats once
  useEffect(() => {
    getAdminStatsAPI()
      .then((r) => setStats(r.data))
      .catch(() => {});
  }, []);

  // Load grievances when filters change
  const fetchGrievances = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedTitle) params.title = debouncedTitle;
      if (filterStatus) params.status = filterStatus;
      if (filterCategory) params.category = filterCategory;
      const res = await getAdminGrievancesAPI(params);
      setGrievances(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load grievances.');
    } finally {
      setLoading(false);
    }
  }, [debouncedTitle, filterStatus, filterCategory]);

  useEffect(() => {
    if (activeTab === 'grievances') fetchGrievances();
  }, [activeTab, fetchGrievances]);

  // Load students
  const fetchStudents = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const res = await getAdminStudentsAPI();
      setStudents(res.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to load students.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (activeTab === 'students') fetchStudents();
  }, [activeTab, fetchStudents]);

  const handleStatusToggle = async (grievanceId, currentStatus) => {
    const newStatus = currentStatus === 'Pending' ? 'Resolved' : 'Pending';
    setUpdatingId(grievanceId);
    try {
      const res = await updateGrievanceStatusAPI(grievanceId, newStatus);
      setGrievances((prev) =>
        prev.map((g) => (g._id === grievanceId ? res.data : g))
      );
      // Refresh stats
      getAdminStatsAPI().then((r) => setStats(r.data)).catch(() => {});
    } catch (err) {
      alert(err.response?.data?.message || 'Failed to update status.');
    } finally {
      setUpdatingId(null);
    }
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const formatDate = (d) =>
    new Date(d).toLocaleDateString('en-IN', {
      day: '2-digit', month: 'short', year: 'numeric',
    });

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
      {/* ── Top Nav ── */}
      <nav className="sticky top-0 z-30 border-b border-slate-800 bg-slate-950/80 backdrop-blur-xl">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            <div className="flex items-center gap-3">
              <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-rose-500 to-orange-500 flex items-center justify-center text-lg shadow-lg shadow-rose-500/25">
                🛡️
              </div>
              <div className="hidden sm:block">
                <h1 className="font-bold text-slate-100 text-sm leading-none">Admin Panel</h1>
                <p className="text-xs text-rose-400 leading-none mt-0.5">Grievance Management</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="hidden sm:flex flex-col items-end">
                <span className="text-sm font-medium text-slate-200">{user?.name}</span>
                <span className="text-xs text-rose-400">Administrator</span>
              </div>
              <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-rose-400 to-orange-500 flex items-center justify-center text-sm font-bold text-white shadow-md">
                {user?.name?.charAt(0)?.toUpperCase() || 'A'}
              </div>
              <button
                id="admin-logout-btn"
                onClick={handleLogout}
                className="btn-secondary text-xs py-1.5 px-3 flex items-center gap-1.5 group"
              >
                <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="text-rose-500 group-hover:text-rose-600 transition-colors">
                  <path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4"></path>
                  <polyline points="16 17 21 12 16 7"></polyline>
                  <line x1="21" y1="12" x2="9" y2="12"></line>
                </svg>
                Logout
              </button>
              <button
                onClick={() => setIsLightMode(!isLightMode)}
                className="btn-secondary text-sm p-1.5 flex items-center justify-center w-8 h-8 rounded-lg transition-transform hover:scale-105"
                title={isLightMode ? "Switch to Dark Mode" : "Switch to Light Mode"}
              >
                {isLightMode ? '🌙' : '☀️'}
              </button>
            </div>
          </div>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* ── Stats Cards ── */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
          {[
            { label: 'Total Grievances', value: stats?.total ?? '—', color: 'from-indigo-500 to-blue-600', icon: '📋' },
            { label: 'Pending', value: stats?.pending ?? '—', color: 'from-amber-500 to-orange-500', icon: '⏳' },
            { label: 'Resolved', value: stats?.resolved ?? '—', color: 'from-emerald-500 to-teal-600', icon: '✅' },
            { label: 'Students', value: stats?.studentCount ?? '—', color: 'from-purple-500 to-pink-600', icon: '👤' },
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
              <div className="flex items-center gap-3 w-full">
                <div className={`w-10 h-10 rounded-xl bg-gradient-to-br ${color} flex items-center justify-center text-lg shadow-lg flex-shrink-0`}>
                  {icon}
                </div>
                <div>
                  <p className="text-2xl font-bold text-slate-100">{value}</p>
                  <p className="text-xs text-slate-400">{label}</p>
                </div>
              </div>
            </GlareHover>
          ))}
        </div>

        {/* ── Tab Navigation ── */}
        <div className="flex gap-1 mb-6 p-1 bg-slate-900 rounded-xl w-fit border border-slate-800">
          {[
            { key: 'grievances', label: '📋 All Grievances' },
            { key: 'students', label: '👤 Students' },
          ].map(({ key, label }) => (
            <button
              key={key}
              id={`tab-${key}`}
              onClick={() => setActiveTab(key)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
                activeTab === key
                  ? 'bg-gradient-to-r from-rose-500 to-orange-500 text-white shadow-md'
                  : 'text-slate-400 hover:text-slate-200'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        {/* ── Grievances Tab ── */}
        {activeTab === 'grievances' && (
          <div className="flex flex-col gap-5">
            {/* Filters */}
            <div className="glass-card p-4">
              <div className="flex flex-wrap gap-3">
                <div className="flex-1 min-w-[200px] relative">
                  <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500 text-sm">🔍</span>
                  <input
                    id="admin-search-title"
                    className="input-field pl-9"
                    placeholder="Search by title..."
                    value={filterTitle}
                    onChange={(e) => setFilterTitle(e.target.value)}
                  />
                </div>
                <select
                  id="filter-status"
                  className="input-field w-36"
                  value={filterStatus}
                  onChange={(e) => setFilterStatus(e.target.value)}
                >
                  <option value="">All Status</option>
                  <option value="Pending">Pending</option>
                  <option value="Resolved">Resolved</option>
                </select>
                <select
                  id="filter-category"
                  className="input-field w-40"
                  value={filterCategory}
                  onChange={(e) => setFilterCategory(e.target.value)}
                >
                  {CATEGORIES.map((c) => (
                    <option key={c} value={c}>{c || 'All Categories'}</option>
                  ))}
                </select>
                {(filterTitle || filterStatus || filterCategory) && (
                  <button
                    id="clear-filters-btn"
                    className="btn-secondary text-xs py-2 px-4"
                    onClick={() => { setFilterTitle(''); setFilterStatus(''); setFilterCategory(''); }}
                  >
                    Clear Filters
                  </button>
                )}
              </div>
            </div>

            {error && <div className="alert-error">⚠ {error}</div>}

            {loading ? (
              <div className="flex justify-center py-16"><Spinner size="lg" /></div>
            ) : grievances.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <div className="text-5xl mb-3">📭</div>
                <p className="text-slate-400">No grievances found matching your filters.</p>
              </div>
            ) : (
              <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700/50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Title</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden md:table-cell">Student</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Category</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Status</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider hidden sm:table-cell">Date</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                      {grievances.map((g) => (
                        <tr key={g._id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-4 py-3">
                            <p className="font-medium text-slate-200 max-w-xs truncate" title={g.title}>{g.title}</p>
                            <p className="text-xs text-slate-500 mt-0.5 max-w-xs truncate hidden sm:block">{g.description}</p>
                          </td>
                          <td className="px-4 py-3 hidden md:table-cell">
                            <p className="text-slate-300">{g.createdBy?.name || 'N/A'}</p>
                            <p className="text-xs text-slate-500">{g.createdBy?.email || ''}</p>
                          </td>
                          <td className="px-4 py-3">
                            <span className="badge-category">{g.category}</span>
                          </td>
                          <td className="px-4 py-3">
                            <span className={g.status === 'Resolved' ? 'badge-resolved' : 'badge-pending'}>
                              <span className={`w-1.5 h-1.5 rounded-full ${g.status === 'Resolved' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                              {g.status}
                            </span>
                          </td>
                          <td className="px-4 py-3 hidden sm:table-cell">
                            <span className="text-slate-400 text-xs">{formatDate(g.createdAt)}</span>
                          </td>
                          <td className="px-4 py-3">
                            <button
                              id={`toggle-status-${g._id}`}
                              onClick={() => handleStatusToggle(g._id, g.status)}
                              disabled={updatingId === g._id}
                              className={`flex items-center gap-1.5 text-xs font-medium py-1.5 px-3 rounded-lg border transition-all duration-150 active:scale-95 ${
                                g.status === 'Pending'
                                  ? 'bg-emerald-500/15 text-emerald-400 border-emerald-500/30 hover:bg-emerald-500/25'
                                  : 'bg-amber-500/15 text-amber-400 border-amber-500/30 hover:bg-amber-500/25'
                              } disabled:opacity-50`}
                            >
                              {updatingId === g._id ? (
                                <Spinner size="sm" />
                              ) : g.status === 'Pending' ? '✓ Resolve' : '↩ Re-open'}
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2 border-t border-slate-700/30 text-xs text-slate-500">
                  Showing {grievances.length} grievance{grievances.length !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        )}

        {/* ── Students Tab ── */}
        {activeTab === 'students' && (
          <div className="flex flex-col gap-5">
            {error && <div className="alert-error">⚠ {error}</div>}
            {loading ? (
              <div className="flex justify-center py-16"><Spinner size="lg" /></div>
            ) : students.length === 0 ? (
              <div className="glass-card p-12 text-center">
                <div className="text-5xl mb-3">👤</div>
                <p className="text-slate-400">No students registered yet.</p>
              </div>
            ) : (
              <div className="glass-card overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-slate-700/50">
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">#</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Name</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Email</th>
                        <th className="text-left px-4 py-3 text-xs font-semibold text-slate-400 uppercase tracking-wider">Registered</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-700/30">
                      {students.map((s, i) => (
                        <tr key={s._id} className="hover:bg-slate-800/30 transition-colors">
                          <td className="px-4 py-3 text-slate-500">{i + 1}</td>
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-2">
                              <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-indigo-400 to-purple-500 flex items-center justify-center text-xs font-bold text-white">
                                {s.name.charAt(0).toUpperCase()}
                              </div>
                              <span className="text-slate-200 font-medium">{s.name}</span>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-slate-400">{s.email}</td>
                          <td className="px-4 py-3 text-slate-400 text-xs">{formatDate(s.createdAt)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
                <div className="px-4 py-2 border-t border-slate-700/30 text-xs text-slate-500">
                  {students.length} registered student{students.length !== 1 ? 's' : ''}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
