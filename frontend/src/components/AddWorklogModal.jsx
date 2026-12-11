import React, { useState, useEffect } from 'react';
import { X, AlertCircle, Clock } from 'lucide-react';
import { apiCreateWorklog, apiUpdateWorklog, apiGetCategories, apiCreateCategory } from '../api';
import { calculateTimeDurationMinutes, getLocalTodayDate } from '../utils/date';

export default function AddWorklogModal({ isOpen, onClose, onSuccess, initialData = null }) {
  const isEditing = Boolean(initialData?.id);

  const [date, setDate] = useState(() => initialData?.date || getLocalTodayDate());
  const [category, setCategory] = useState(() => initialData?.category || 'Python Learning');
  const [tasks, setTasks] = useState(() => initialData?.tasks || '');
  const [outcome, setOutcome] = useState(() => initialData?.outcome || '');
  const [section, setSection] = useState(() => initialData?.section || '');
  const [priority, setPriority] = useState(() => initialData?.priority || 'Medium');
  const [status, setStatus] = useState(() => initialData?.status || 'In Progress');
  const [totalPlannedTime, setTotalPlannedTime] = useState(() => initialData?.total_planned_time ?? 60);
  const [startTime, setStartTime] = useState(() =>
    initialData?.start_time ? initialData.start_time.substring(0, 5) : '09:05',
  );
  const [endTime, setEndTime] = useState(() =>
    initialData?.end_time ? initialData.end_time.substring(0, 5) : '10:05',
  );
  const [manualActualTime, setManualActualTime] = useState(() => initialData?.total_actual_time ?? 60);
  const [isManualTime, setIsManualTime] = useState(() => initialData?.is_manual_time ?? false);
  const [isBreak, setIsBreak] = useState(() => initialData?.is_break ?? false);
  const [remarks, setRemarks] = useState(() => initialData?.remarks || '');

  const [categories, setCategories] = useState([]);
  const [showNewCatInput, setShowNewCatInput] = useState(false);
  const [newCatName, setNewCatName] = useState('');
  const [creatingCategory, setCreatingCategory] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!isOpen) return undefined;
    let active = true;
    async function loadCategories() {
      try {
        const cats = await apiGetCategories();
        if (active && cats?.length) {
          setCategories(cats);
        }
      } catch (err) {
        if (active) {
          setError(err.message || 'Could not load categories.');
        }
      }
    }
    loadCategories();
    return () => {
      active = false;
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const computedDuration = calculateTimeDurationMinutes(startTime, endTime);
  const displayedActualTime = isManualTime ? manualActualTime : computedDuration;

  const handleToggleManualTime = (checked) => {
    setIsManualTime(checked);
    if (checked) {
      setManualActualTime(computedDuration);
    }
  };

  const handleCreateCategory = async () => {
    const trimmed = newCatName.trim();
    if (!trimmed) {
      setError('Enter a category name before saving.');
      return;
    }
    setError(null);
    setCreatingCategory(true);
    try {
      const newCat = await apiCreateCategory({ name: trimmed });
      setCategories((prev) => [...prev, newCat]);
      setCategory(newCat.name);
      setNewCatName('');
      setShowNewCatInput(false);
    } catch (err) {
      setError(`Could not create category: ${err.message}`);
    } finally {
      setCreatingCategory(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError(null);

    if (!date) {
      setError('Date is required.');
      return;
    }
    if (!tasks.trim()) {
      setError('Tasks description is required.');
      return;
    }
    if (!outcome.trim()) {
      setError('Outcome is required. Please specify what was learned or completed.');
      return;
    }

    const plannedNum = Number(totalPlannedTime);
    const actualNum = Number(displayedActualTime);
    if (Number.isNaN(plannedNum) || plannedNum < 0 || plannedNum > 10080) {
      setError('Planned time must be between 0 and 10,080 minutes.');
      return;
    }
    if (Number.isNaN(actualNum) || actualNum < 0 || actualNum > 1440) {
      setError('Actual time must be between 0 and 1,440 minutes.');
      return;
    }

    setLoading(true);
    const payload = {
      date,
      category,
      tasks: tasks.trim(),
      outcome: outcome.trim(),
      section: section.trim(),
      priority,
      status,
      total_planned_time: plannedNum,
      start_time: startTime ? `${startTime}:00` : null,
      end_time: endTime ? `${endTime}:00` : null,
      total_actual_time: actualNum,
      is_manual_time: isManualTime,
      is_break: isBreak,
      remarks: remarks.trim(),
    };

    try {
      if (isEditing) {
        await apiUpdateWorklog(initialData.id, payload);
      } else {
        await apiCreateWorklog(payload);
      }
      onSuccess?.();
      onClose();
    } catch (err) {
      setError(err.message || 'Failed to save entry.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        {/* Header */}
        <div className="modal-header">
          <div>
            <div style={{ fontWeight: '700', fontSize: '1.15rem', color: 'var(--text-main)' }}>
              {isEditing ? 'Edit Worklog Entry' : 'Log Daily Work / Learning Task'}
            </div>
            <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
              Matches the exact 12 columns from your Google Sheet
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="modal-close-btn"
            aria-label="Close modal"
          >
            <X size={20} />
          </button>
        </div>

        {/* Error Alert */}
        {error && (
          <div className="alert-banner alert-warning" role="alert" style={{ margin: '16px 24px 0' }}>
            <AlertCircle size={18} style={{ flexShrink: 0 }} />
            <div>{error}</div>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit}>
          <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
            {/* Row 1: Date & Category */}
            <div className="form-grid-2">
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="worklog-date">1. Date *</label>
                <input
                  id="worklog-date"
                  type="date"
                  required
                  className="form-control"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label" htmlFor="worklog-category">2. Category *</label>
                  <button
                    type="button"
                    onClick={() => {
                      setShowNewCatInput(!showNewCatInput);
                      setError(null);
                    }}
                    className="btn-link-accent"
                  >
                    {showNewCatInput ? 'Cancel' : '+ Custom Category'}
                  </button>
                </div>
                {!showNewCatInput ? (
                  <select
                    id="worklog-category"
                    className="form-control"
                    value={category}
                    onChange={(e) => setCategory(e.target.value)}
                  >
                    {categories.length === 0 && <option value={category}>{category}</option>}
                    {categories.map((c) => (
                      <option key={c.id} value={c.name}>{c.name}</option>
                    ))}
                  </select>
                ) : (
                  <div style={{ display: 'flex', gap: '6px' }}>
                    <input
                      type="text"
                      className="form-control"
                      placeholder="Category name"
                      value={newCatName}
                      onChange={(e) => setNewCatName(e.target.value)}
                    />
                    <button
                      type="button"
                      className="btn btn-primary btn-sm"
                      disabled={creatingCategory}
                      onClick={handleCreateCategory}
                    >
                      {creatingCategory ? '...' : 'Save'}
                    </button>
                  </div>
                )}
              </div>
            </div>

            {/* Row 2: Tasks */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="worklog-tasks">3. Tasks (Activity Description) *</label>
              <input
                id="worklog-tasks"
                type="text"
                required
                className="form-control"
                placeholder="e.g. Mastered Python Dictionaries, Built SQL JOIN test suite"
                value={tasks}
                onChange={(e) => setTasks(e.target.value)}
              />
            </div>

            {/* Row 3: Outcome */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="worklog-outcome">4. Outcome (As Specific as Possible) *</label>
              <textarea
                id="worklog-outcome"
                required
                rows={3}
                className="form-control"
                placeholder="Describe concepts learned, problems solved, queries written, or components implemented..."
                value={outcome}
                onChange={(e) => setOutcome(e.target.value)}
              />
            </div>

            {/* Row 4: Section & Priority & Status */}
            <div className="form-grid-3">
              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="worklog-section">5. Section (Optional)</label>
                <input
                  id="worklog-section"
                  type="text"
                  className="form-control"
                  placeholder="Module / Course / Chapter"
                  value={section}
                  onChange={(e) => setSection(e.target.value)}
                />
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="worklog-priority">6. Priority</label>
                <select
                  id="worklog-priority"
                  className="form-control"
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                >
                  <option value="High">High</option>
                  <option value="Medium">Medium</option>
                  <option value="Low">Low</option>
                </select>
              </div>

              <div className="form-group" style={{ margin: 0 }}>
                <label className="form-label" htmlFor="worklog-status">7. Status</label>
                <select
                  id="worklog-status"
                  className="form-control"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                >
                  <option value="Not Started">Not Started</option>
                  <option value="In Progress">In Progress</option>
                  <option value="Done">Done</option>
                  <option value="Blocked">Blocked</option>
                </select>
              </div>
            </div>

            {/* Row 5: Planned Time & Start Time & End Time & Actual Time */}
            <div className="glass-inset-panel">
              <div
                style={{
                  fontSize: '0.8rem',
                  fontWeight: '600',
                  color: 'var(--text-main)',
                  marginBottom: '10px',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '6px',
                }}
              >
                <Clock size={15} color="var(--primary)" /> Time Tracking (9:05 AM – 6:30 PM Workday)
              </div>
              <div className="form-grid-4">
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }} htmlFor="worklog-planned">
                    8. Planned (min)
                  </label>
                  <input
                    id="worklog-planned"
                    type="number"
                    min="0"
                    max="10080"
                    className="form-control"
                    value={totalPlannedTime}
                    onChange={(e) => setTotalPlannedTime(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }} htmlFor="worklog-start">
                    9. Start Time
                  </label>
                  <input
                    id="worklog-start"
                    type="time"
                    className="form-control"
                    value={startTime}
                    onChange={(e) => setStartTime(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }} htmlFor="worklog-end">
                    10. End Time
                  </label>
                  <input
                    id="worklog-end"
                    type="time"
                    className="form-control"
                    value={endTime}
                    onChange={(e) => setEndTime(e.target.value)}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" style={{ fontSize: '0.75rem' }} htmlFor="worklog-actual">
                    11. Actual (min)
                  </label>
                  <input
                    id="worklog-actual"
                    type="number"
                    min="0"
                    max="1440"
                    disabled={!isManualTime}
                    className="form-control"
                    style={{ opacity: !isManualTime ? 0.78 : 1 }}
                    value={displayedActualTime}
                    onChange={(e) => setManualActualTime(e.target.value)}
                  />
                </div>
              </div>

              <div style={{ display: 'flex', gap: '20px', flexWrap: 'wrap', marginTop: '10px', fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isManualTime}
                    onChange={(e) => handleToggleManualTime(e.target.checked)}
                  />
                  <span>Manual Time Override (validate & flag adjustments)</span>
                </label>

                <label style={{ display: 'flex', alignItems: 'center', gap: '6px', cursor: 'pointer' }}>
                  <input
                    type="checkbox"
                    checked={isBreak}
                    onChange={(e) => setIsBreak(e.target.checked)}
                  />
                  <span>Mark as Break (excluded from productive hours total)</span>
                </label>
              </div>
            </div>

            {/* Row 6: Remarks */}
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" htmlFor="worklog-remarks">12. Remarks (Challenges, Next Steps, Notes)</label>
              <textarea
                id="worklog-remarks"
                rows={2}
                className="form-control"
                placeholder="List challenges faced, pending questions, or next day's planned steps..."
                value={remarks}
                onChange={(e) => setRemarks(e.target.value)}
              />
            </div>
          </div>

          <div className="modal-footer">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={onClose}
              disabled={loading}
            >
              Cancel
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={loading}
            >
              {loading ? 'Saving...' : isEditing ? 'Update Entry' : 'Save to Database'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
