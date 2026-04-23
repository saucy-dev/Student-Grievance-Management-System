import React, { useState } from 'react';
import { createGrievanceAPI } from '../services/api';
import Spinner from './Spinner';

const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];

const GrievanceForm = ({ onGrievanceCreated }) => {
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: 'Academic',
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
    setError('');
    setSuccess('');
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    if (!formData.title.trim() || !formData.description.trim()) {
      setError('Title and description are required.');
      return;
    }

    setLoading(true);
    try {
      const res = await createGrievanceAPI(formData);
      onGrievanceCreated(res.data);
      setSuccess('Grievance submitted successfully!');
      setFormData({ title: '', description: '', category: 'Academic' });
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to submit grievance.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="glass-card p-6">
      <div className="flex items-center gap-3 mb-5">
        <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-lg">
          📝
        </div>
        <div>
          <h2 className="font-bold text-slate-100 text-lg">Submit New Grievance</h2>
          <p className="text-sm text-slate-400">Fill in the details below to raise your complaint</p>
        </div>
      </div>

      {error && <div className="alert-error mb-4">⚠ {error}</div>}
      {success && <div className="alert-success mb-4">✓ {success}</div>}

      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div>
          <label htmlFor="title" className="block text-sm font-medium text-slate-400 mb-1.5">
            Grievance Title *
          </label>
          <input
            id="title"
            name="title"
            type="text"
            className="input-field"
            placeholder="Brief title describing your issue"
            value={formData.title}
            onChange={handleChange}
            maxLength={150}
            required
          />
        </div>

        <div>
          <label htmlFor="description" className="block text-sm font-medium text-slate-400 mb-1.5">
            Description *
          </label>
          <textarea
            id="description"
            name="description"
            className="input-field resize-none"
            placeholder="Describe your grievance in detail..."
            rows={4}
            value={formData.description}
            onChange={handleChange}
            required
          />
        </div>

        <div>
          <label htmlFor="category" className="block text-sm font-medium text-slate-400 mb-1.5">
            Category *
          </label>
          <select
            id="category"
            name="category"
            className="input-field"
            value={formData.category}
            onChange={handleChange}
          >
            {CATEGORIES.map((cat) => (
              <option key={cat} value={cat}>
                {cat}
              </option>
            ))}
          </select>
        </div>

        <button
          id="submit-grievance-btn"
          type="submit"
          className="btn-primary flex items-center justify-center gap-2 mt-1"
          disabled={loading}
        >
          {loading ? <Spinner size="sm" /> : null}
          {loading ? 'Submitting...' : '🚀 Submit Grievance'}
        </button>
      </form>
    </div>
  );
};

export default GrievanceForm;
