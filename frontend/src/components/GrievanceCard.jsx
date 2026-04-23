import React, { useState } from 'react';
import { updateGrievanceAPI } from '../services/api';
import Spinner from './Spinner';

const CATEGORIES = ['Academic', 'Hostel', 'Transport', 'Other'];
const STATUSES = ['Pending', 'Resolved'];

const GrievanceCard = ({ grievance, onUpdate, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: grievance.title,
    description: grievance.description,
    category: grievance.category,
    status: grievance.status,
  });
  const [updating, setUpdating] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState('');

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-IN', {
      day: '2-digit',
      month: 'short',
      year: 'numeric',
    });
  };

  const handleUpdate = async () => {
    setError('');
    if (!editData.title.trim() || !editData.description.trim()) {
      setError('Title and description are required.');
      return;
    }
    setUpdating(true);
    try {
      const res = await updateGrievanceAPI(grievance._id, editData);
      onUpdate(res.data);
      setIsEditing(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update grievance.');
    } finally {
      setUpdating(false);
    }
  };

  const handleDelete = async () => {
    if (!window.confirm('Are you sure you want to delete this grievance?')) return;
    setDeleting(true);
    try {
      await onDelete(grievance._id);
    } catch {
      setDeleting(false);
    }
  };

  const handleCancel = () => {
    setEditData({
      title: grievance.title,
      description: grievance.description,
      category: grievance.category,
      status: grievance.status,
    });
    setError('');
    setIsEditing(false);
  };

  return (
    <div className="glass-card p-5 flex flex-col gap-3 hover:border-slate-600/70 transition-all duration-200 animate-fade-in">
      {isEditing ? (
        /* ── Edit Mode ── */
        <div className="flex flex-col gap-3">
          <h3 className="text-base font-semibold text-indigo-400 uppercase tracking-wider">Editing Grievance</h3>

          {error && (
            <div className="alert-error text-xs">{error}</div>
          )}

          <div>
            <label className="block text-sm text-slate-400 mb-1">Title</label>
            <input
              id={`edit-title-${grievance._id}`}
              className="input-field text-sm py-2"
              value={editData.title}
              onChange={(e) => setEditData({ ...editData, title: e.target.value })}
              placeholder="Grievance title"
            />
          </div>

          <div>
            <label className="block text-sm text-slate-400 mb-1">Description</label>
            <textarea
              id={`edit-desc-${grievance._id}`}
              className="input-field text-sm py-2 resize-none"
              rows={3}
              value={editData.description}
              onChange={(e) => setEditData({ ...editData, description: e.target.value })}
              placeholder="Describe your grievance"
            />
          </div>

          <div className="flex gap-3">
            <div className="flex-1">
              <label className="block text-sm text-slate-400 mb-1">Category</label>
              <select
                id={`edit-category-${grievance._id}`}
                className="input-field text-sm py-2"
                value={editData.category}
                onChange={(e) => setEditData({ ...editData, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>{c}</option>
                ))}
              </select>
            </div>
            <div className="flex-1">
              <label className="block text-sm text-slate-400 mb-1">Status</label>
              <select
                id={`edit-status-${grievance._id}`}
                className="input-field text-sm py-2"
                value={editData.status}
                onChange={(e) => setEditData({ ...editData, status: e.target.value })}
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>{s}</option>
                ))}
              </select>
            </div>
          </div>

          <div className="flex gap-2 pt-1">
            <button
              id={`save-btn-${grievance._id}`}
              className="btn-success flex items-center gap-1.5"
              onClick={handleUpdate}
              disabled={updating}
            >
              {updating ? <Spinner size="sm" /> : null}
              {updating ? 'Saving...' : '✓ Save Changes'}
            </button>
            <button
              id={`cancel-btn-${grievance._id}`}
              className="btn-secondary text-xs py-1.5 px-4"
              onClick={handleCancel}
            >
              Cancel
            </button>
          </div>
        </div>
      ) : (
        /* ── View Mode ── */
        <>
          <div className="flex items-start justify-between gap-2">
            <div className="flex-1 min-w-0">
              <h3 className="font-semibold text-slate-100 text-base leading-snug truncate" title={grievance.title}>
                {grievance.title}
              </h3>
              <p className="text-sm text-slate-500 mt-1">{formatDate(grievance.createdAt)}</p>
            </div>
            <div className="flex items-center gap-1.5 flex-shrink-0">
              <span className="badge-category">{grievance.category}</span>
              <span className={grievance.status === 'Resolved' ? 'badge-resolved' : 'badge-pending'}>
                <span className={`w-1.5 h-1.5 rounded-full ${grievance.status === 'Resolved' ? 'bg-emerald-400' : 'bg-amber-400'}`} />
                {grievance.status}
              </span>
            </div>
          </div>

          <p className="text-slate-400 text-sm leading-relaxed line-clamp-3">
            {grievance.description}
          </p>

          <div className="flex gap-2 pt-1 border-t border-slate-700/50">
            <button
              id={`edit-btn-${grievance._id}`}
              className="btn-success"
              onClick={() => setIsEditing(true)}
            >
              ✎ Edit
            </button>
            <button
              id={`delete-btn-${grievance._id}`}
              className="btn-danger flex items-center gap-1.5"
              onClick={handleDelete}
              disabled={deleting}
            >
              {deleting ? <Spinner size="sm" /> : null}
              {deleting ? 'Deleting...' : '✕ Delete'}
            </button>
          </div>
        </>
      )}
    </div>
  );
};

export default GrievanceCard;
