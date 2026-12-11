import React, { useCallback, useEffect, useState } from 'react';
import {
  Plus,
  BookOpen,
  X,
  Edit2,
  Trash2,
  AlertTriangle,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  apiGetLearningTracks,
  apiGetLearningTopics,
  apiCreateLearningTrack,
  apiCreateLearningTopic,
  apiUpdateLearningTopic,
  apiDeleteLearningTopic,
} from '../api';
import { useAuth } from '../context/useAuth';
import EmployeeSelector from '../components/EmployeeSelector';
import { getLocalTodayDate } from '../utils/date';

export default function LearningTrackerPage({
  refreshToken = 0,
  onDataChanged,
  employees = [],
  selectedEmployeeId = '',
  onSelectEmployee,
}) {
  const { isManager } = useAuth();
  const [tracks, setTracks] = useState([]);
  const [selectedTrackId, setSelectedTrackId] = useState(null);
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);
  const [topicsLoading, setTopicsLoading] = useState(false);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);

  // Modals
  const [showAddTrackModal, setShowAddTrackModal] = useState(false);
  const [showTopicModal, setShowTopicModal] = useState(false);
  const [selectedTopic, setSelectedTopic] = useState(null);
  const [modalError, setModalError] = useState(null);
  const [savingModal, setSavingModal] = useState(false);

  // New Track form
  const [newTrackName, setNewTrackName] = useState('');
  const [newTrackDesc, setNewTrackDesc] = useState('');
  const [newTrackColor, setNewTrackColor] = useState('#2d6a3e');

  // Topic Form
  const [topicForm, setTopicForm] = useState({
    track: '',
    module_or_topic: '',
    learning_objective: '',
    current_status: 'Not Started',
    date_started: '',
    target_completion_date: '',
    actual_completion_date: '',
    progress_percentage: 0,
    time_invested_minutes: 0,
    what_i_learned: '',
    what_i_still_need_to_learn: '',
    next_learning_action: '',
  });

  const userScopeId = isManager && selectedEmployeeId ? selectedEmployeeId : undefined;

  const fetchTracks = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const trackData = await apiGetLearningTracks(userScopeId);
      const list = Array.isArray(trackData) ? trackData : trackData?.results || [];
      setTracks(list);
      setSelectedTrackId((prev) => {
        if (prev && list.some((t) => t.id === prev)) return prev;
        return list[0]?.id ?? null;
      });
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch learning tracks.');
    } finally {
      setLoading(false);
    }
  }, [userScopeId]);

  const loadTopics = useCallback(async (trackId) => {
    if (!trackId) {
      setTopics([]);
      return;
    }
    setTopicsLoading(true);
    try {
      const tList = await apiGetLearningTopics({
        track_id: trackId,
        user_id: userScopeId,
      });
      setTopics(Array.isArray(tList) ? tList : tList?.results || []);
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch learning topics.');
    } finally {
      setTopicsLoading(false);
    }
  }, [userScopeId]);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        fetchTracks();
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchTracks, refreshToken]);

  useEffect(() => {
    if (!selectedTrackId) return undefined;
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        loadTopics(selectedTrackId);
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [selectedTrackId, loadTopics, refreshToken]);

  const handleCreateTrack = async (e) => {
    e.preventDefault();
    setModalError(null);
    if (!newTrackName.trim()) {
      setModalError('Track name is required.');
      return;
    }
    setSavingModal(true);
    try {
      const created = await apiCreateLearningTrack({
        name: newTrackName.trim(),
        description: newTrackDesc.trim(),
        color: newTrackColor,
      });
      setShowAddTrackModal(false);
      setNewTrackName('');
      setNewTrackDesc('');
      setSelectedTrackId(created.id);
      setFeedback(`Created learning track "${created.name}".`);
      await fetchTracks();
      onDataChanged?.();
    } catch (err) {
      setModalError(err.message || 'Failed to create track.');
    } finally {
      setSavingModal(false);
    }
  };

  const handleOpenAddTopic = () => {
    setModalError(null);
    setTopicForm({
      track: selectedTrackId,
      module_or_topic: '',
      learning_objective: '',
      current_status: 'In Progress',
      date_started: getLocalTodayDate(),
      target_completion_date: '',
      actual_completion_date: '',
      progress_percentage: 20,
      time_invested_minutes: 60,
      what_i_learned: '',
      what_i_still_need_to_learn: '',
      next_learning_action: '',
    });
    setSelectedTopic(null);
    setShowTopicModal(true);
  };

  const handleOpenEditTopic = (topic) => {
    setModalError(null);
    setSelectedTopic(topic);
    setTopicForm({
      track: topic.track,
      module_or_topic: topic.module_or_topic,
      learning_objective: topic.learning_objective || '',
      current_status: topic.current_status,
      date_started: topic.date_started || '',
      target_completion_date: topic.target_completion_date || '',
      actual_completion_date: topic.actual_completion_date || '',
      progress_percentage: topic.progress_percentage ?? 0,
      time_invested_minutes: topic.time_invested_minutes ?? 0,
      what_i_learned: topic.what_i_learned || '',
      what_i_still_need_to_learn: topic.what_i_still_need_to_learn || '',
      next_learning_action: topic.next_learning_action || '',
    });
    setShowTopicModal(true);
  };

  const handleSaveTopic = async (e) => {
    e.preventDefault();
    setModalError(null);

    if (!topicForm.module_or_topic.trim()) {
      setModalError('Module or topic name is required.');
      return;
    }
    const progressNum = Number(topicForm.progress_percentage);
    const timeNum = Number(topicForm.time_invested_minutes);
    if (Number.isNaN(progressNum) || progressNum < 0 || progressNum > 100) {
      setModalError('Progress percentage must be between 0 and 100.');
      return;
    }
    if (Number.isNaN(timeNum) || timeNum < 0) {
      setModalError('Time invested cannot be negative.');
      return;
    }
    if (
      topicForm.date_started &&
      topicForm.target_completion_date &&
      topicForm.target_completion_date < topicForm.date_started
    ) {
      setModalError('Target completion date cannot be earlier than start date.');
      return;
    }
    if (
      topicForm.date_started &&
      topicForm.actual_completion_date &&
      topicForm.actual_completion_date < topicForm.date_started
    ) {
      setModalError('Actual completion date cannot be earlier than start date.');
      return;
    }

    const payload = {
      ...topicForm,
      track: selectedTopic ? topicForm.track : selectedTrackId,
      module_or_topic: topicForm.module_or_topic.trim(),
      learning_objective: topicForm.learning_objective.trim(),
      progress_percentage: progressNum,
      time_invested_minutes: timeNum,
      date_started: topicForm.date_started || null,
      target_completion_date: topicForm.target_completion_date || null,
      actual_completion_date: topicForm.actual_completion_date || null,
      what_i_learned: topicForm.what_i_learned.trim(),
      what_i_still_need_to_learn: topicForm.what_i_still_need_to_learn.trim(),
      next_learning_action: topicForm.next_learning_action.trim(),
    };

    setSavingModal(true);
    try {
      if (selectedTopic) {
        await apiUpdateLearningTopic(selectedTopic.id, payload);
        setFeedback(`Updated topic "${payload.module_or_topic}".`);
      } else {
        await apiCreateLearningTopic(payload);
        setFeedback(`Added topic "${payload.module_or_topic}".`);
      }
      setShowTopicModal(false);
      await Promise.all([loadTopics(selectedTrackId), fetchTracks()]);
      onDataChanged?.();
    } catch (err) {
      setModalError(err.message || 'Failed to save topic.');
    } finally {
      setSavingModal(false);
    }
  };

  const handleDeleteTopic = async (id) => {
    if (isManager) return;
    if (window.confirm('Are you sure you want to delete this topic?')) {
      setError(null);
      try {
        await apiDeleteLearningTopic(id);
        setFeedback('Learning topic deleted.');
        await Promise.all([loadTopics(selectedTrackId), fetchTracks()]);
        onDataChanged?.();
      } catch (err) {
        setError(`Failed to delete topic: ${err.message}`);
      }
    }
  };

  const activeTrack = tracks.find((t) => t.id === selectedTrackId);

  return (
    <div>
      {/* Title & Actions */}
      <div className="page-header-row">
        <div>
          <h1 className="page-title">Daily Technical Learning Tracker</h1>
          <p className="page-subtitle">
            Structured curriculums for HTML/CSS, JS, React, Python, Django, SQL, and GenAI.
          </p>
        </div>

        <div className="page-header-actions">
          {isManager && onSelectEmployee && (
            <EmployeeSelector
              employees={employees}
              selectedEmployeeId={selectedEmployeeId}
              onChange={onSelectEmployee}
            />
          )}
          {!isManager && (
            <>
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => {
                  setModalError(null);
                  setShowAddTrackModal(true);
                }}
              >
                <Plus size={16} /> New Track
              </button>
              <button
                type="button"
                className="btn btn-primary"
                onClick={handleOpenAddTopic}
                disabled={!selectedTrackId}
              >
                <Plus size={16} /> Add Topic to Track
              </button>
            </>
          )}
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-warning" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchTracks}>
            Retry
          </button>
        </div>
      )}

      {feedback && (
        <div className="alert-banner alert-success" role="status">
          <CheckCircle2 size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{feedback}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={() => setFeedback(null)}>
            Dismiss
          </button>
        </div>
      )}

      {/* Tracks Selection Grid */}
      {loading ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px', color: 'var(--text-muted)', marginBottom: '24px' }}>
          Loading learning tracks...
        </div>
      ) : tracks.length === 0 ? (
        <div className="card" style={{ textAlign: 'center', padding: '44px', color: 'var(--text-muted)', marginBottom: '24px' }}>
          No learning tracks available yet.
        </div>
      ) : (
        <div
          style={{
            display: 'grid',
            gridTemplateColumns: 'repeat(auto-fill, minmax(240px, 1fr))',
            gap: '16px',
            marginBottom: '28px',
          }}
        >
          {tracks.map((track) => {
            const isSelected = track.id === selectedTrackId;
            return (
              <div
                key={track.id}
                onClick={() => setSelectedTrackId(track.id)}
                className={`card track-card ${isSelected ? 'is-selected' : ''}`}
                style={{
                  cursor: 'pointer',
                  borderColor: isSelected ? track.color || 'var(--primary)' : undefined,
                  boxShadow: isSelected ? `0 0 0 2px ${track.color || 'var(--primary)'}` : undefined,
                  padding: '16px',
                }}
              >
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
                  <span
                    style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      width: '32px',
                      height: '32px',
                      borderRadius: '8px',
                      backgroundColor: `${track.color || '#2d6a3e'}22`,
                      color: track.color || 'var(--primary)',
                    }}
                  >
                    <BookOpen size={16} />
                  </span>
                  <span style={{ fontSize: '0.85rem', fontWeight: '700', color: track.color || 'var(--primary)' }}>
                    {track.average_progress || 0}%
                  </span>
                </div>
                <div style={{ fontWeight: '600', fontSize: '0.95rem', color: 'var(--text-main)', marginBottom: '4px' }}>
                  {track.name}
                </div>
                <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginBottom: '10px', height: '32px', overflow: 'hidden' }}>
                  {track.description || 'Core technology curriculum and practical concepts.'}
                </div>

                <div className="dashboard-progress-track" style={{ marginTop: 0 }}>
                  <span
                    style={{
                      width: `${track.average_progress || 0}%`,
                      backgroundColor: track.color || 'var(--primary)',
                    }}
                  />
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.7rem', color: 'var(--text-muted)', marginTop: '6px' }}>
                  <span>{track.completed_topics || 0}/{track.total_topics || 0} completed</span>
                  <span>{track.total_time_display || '0m'} invested</span>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Selected Track Detailed Topics List */}
      {activeTrack && (
        <div className="card">
          <div className="card-header">
            <div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <span style={{ width: '12px', height: '12px', borderRadius: '50%', backgroundColor: activeTrack.color || 'var(--primary)' }} />
                <span className="card-title">{activeTrack.name} Curriculum Topics</span>
              </div>
              <div className="card-subtitle">{activeTrack.description}</div>
            </div>
            {!isManager && (
              <button type="button" className="btn btn-secondary btn-sm" onClick={handleOpenAddTopic}>
                <Plus size={15} /> Add Topic
              </button>
            )}
          </div>

          {topicsLoading ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              Loading curriculum topics...
            </div>
          ) : topics.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px', color: 'var(--text-muted)' }}>
              No topics added to this track yet.{' '}
              {!isManager && 'Click "Add Topic" to record what you plan to learn.'}
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {topics.map((t) => (
                <div key={t.id} className="timeline-item" style={{ flexDirection: 'column', gap: '10px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '8px', width: '100%' }}>
                    <div>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap', marginBottom: '6px' }}>
                        <span style={{ fontWeight: '600', fontSize: '1.05rem', color: 'var(--text-main)' }}>
                          {t.module_or_topic}
                        </span>
                        <span className={`badge badge-${t.current_status.toLowerCase().replace(' ', '-')}`}>
                          {t.current_status}
                        </span>
                        <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>
                          • {t.time_invested_display} invested
                        </span>
                      </div>
                      {t.learning_objective && (
                        <div style={{ fontSize: '0.85rem', color: 'var(--text-main)' }}>
                          <strong>Objective:</strong> {t.learning_objective}
                        </div>
                      )}
                    </div>

                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                      <div style={{ textAlign: 'right', minWidth: '84px' }}>
                        <div style={{ fontSize: '0.85rem', fontWeight: '700', color: 'var(--primary)' }}>
                          {t.progress_percentage}% Done
                        </div>
                      </div>
                      {!isManager && (
                        <div style={{ display: 'flex', gap: '4px' }}>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleOpenEditTopic(t)}
                            title="Edit / Update progress"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            style={{ color: 'var(--danger-text)' }}
                            onClick={() => handleDeleteTopic(t.id)}
                            title="Delete topic"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>
                  </div>

                  <div className="dashboard-progress-track" style={{ marginTop: 0, width: '100%' }}>
                    <span
                      style={{
                        width: `${t.progress_percentage}%`,
                        backgroundColor: t.current_status === 'Completed' ? 'var(--success)' : 'var(--primary)',
                      }}
                    />
                  </div>

                  <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '10px', fontSize: '0.8rem', width: '100%' }}>
                    {t.what_i_learned && (
                      <div className="glass-inset-panel" style={{ padding: '8px 12px' }}>
                        <strong style={{ color: 'var(--success-text)' }}>What I Learned:</strong>
                        <div style={{ marginTop: '2px', color: 'var(--text-main)' }}>{t.what_i_learned}</div>
                      </div>
                    )}
                    {t.what_i_still_need_to_learn && (
                      <div className="glass-inset-panel" style={{ padding: '8px 12px' }}>
                        <strong style={{ color: 'var(--warning-text)' }}>Still Need to Learn:</strong>
                        <div style={{ marginTop: '2px', color: 'var(--text-main)' }}>{t.what_i_still_need_to_learn}</div>
                      </div>
                    )}
                    {t.next_learning_action && (
                      <div className="glass-inset-panel" style={{ padding: '8px 12px' }}>
                        <strong style={{ color: 'var(--primary)' }}>Next Learning Action:</strong>
                        <div style={{ marginTop: '2px', color: 'var(--text-main)' }}>{t.next_learning_action}</div>
                      </div>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Modal: Add Track */}
      {showAddTrackModal && (
        <div className="modal-backdrop" onClick={() => setShowAddTrackModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()} style={{ maxWidth: '440px' }}>
            <div className="modal-header">
              <span className="card-title">Create New Learning Track</span>
              <button type="button" onClick={() => setShowAddTrackModal(false)} className="modal-close-btn" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {modalError && (
              <div className="alert-banner alert-warning" role="alert" style={{ margin: '14px 24px 0' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <div>{modalError}</div>
              </div>
            )}
            <form onSubmit={handleCreateTrack}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="track-name">Technology / Track Name *</label>
                  <input
                    id="track-name"
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Next.js, Kubernetes, Machine Learning"
                    value={newTrackName}
                    onChange={(e) => setNewTrackName(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="track-desc">Curriculum Description</label>
                  <textarea
                    id="track-desc"
                    rows={2}
                    className="form-control"
                    placeholder="Brief description of skills and topics covered..."
                    value={newTrackDesc}
                    onChange={(e) => setNewTrackDesc(e.target.value)}
                  />
                </div>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="track-color">Badge Color</label>
                  <input
                    id="track-color"
                    type="color"
                    className="form-control"
                    style={{ height: '40px', padding: '4px' }}
                    value={newTrackColor}
                    onChange={(e) => setNewTrackColor(e.target.value)}
                  />
                </div>
              </div>
              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowAddTrackModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingModal}>
                  {savingModal ? 'Creating...' : 'Create Track'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Modal: Add/Edit Topic */}
      {showTopicModal && (
        <div className="modal-backdrop" onClick={() => setShowTopicModal(false)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="card-title">
                {selectedTopic ? 'Update Learning Topic & Progress' : 'Add Topic to Track'}
              </span>
              <button type="button" onClick={() => setShowTopicModal(false)} className="modal-close-btn" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            {modalError && (
              <div className="alert-banner alert-warning" role="alert" style={{ margin: '14px 24px 0' }}>
                <AlertCircle size={16} style={{ flexShrink: 0 }} />
                <div>{modalError}</div>
              </div>
            )}
            <form onSubmit={handleSaveTopic}>
              <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="topic-name">Module or Topic Name *</label>
                  <input
                    id="topic-name"
                    type="text"
                    required
                    className="form-control"
                    placeholder="e.g. Dictionaries & OOP concepts, INNER/OUTER JOINs"
                    value={topicForm.module_or_topic}
                    onChange={(e) => setTopicForm({ ...topicForm, module_or_topic: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="topic-objective">Learning Objective</label>
                  <textarea
                    id="topic-objective"
                    rows={2}
                    className="form-control"
                    placeholder="Specific goal or concept to understand..."
                    value={topicForm.learning_objective}
                    onChange={(e) => setTopicForm({ ...topicForm, learning_objective: e.target.value })}
                  />
                </div>

                <div className="form-grid-3">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" htmlFor="topic-status">Current Status</label>
                    <select
                      id="topic-status"
                      className="form-control"
                      value={topicForm.current_status}
                      onChange={(e) => setTopicForm({ ...topicForm, current_status: e.target.value })}
                    >
                      <option value="Not Started">Not Started</option>
                      <option value="In Progress">In Progress</option>
                      <option value="Completed">Completed</option>
                      <option value="On Hold">On Hold</option>
                    </select>
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" htmlFor="topic-progress">Progress (% 0-100)</label>
                    <input
                      id="topic-progress"
                      type="number"
                      min="0"
                      max="100"
                      className="form-control"
                      value={topicForm.progress_percentage}
                      onChange={(e) => setTopicForm({ ...topicForm, progress_percentage: Number(e.target.value) })}
                    />
                  </div>

                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" htmlFor="topic-minutes">Time Invested (min)</label>
                    <input
                      id="topic-minutes"
                      type="number"
                      min="0"
                      className="form-control"
                      value={topicForm.time_invested_minutes}
                      onChange={(e) => setTopicForm({ ...topicForm, time_invested_minutes: Number(e.target.value) })}
                    />
                  </div>
                </div>

                <div className="form-grid-3">
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" htmlFor="topic-date-started">Date Started</label>
                    <input
                      id="topic-date-started"
                      type="date"
                      className="form-control"
                      value={topicForm.date_started}
                      onChange={(e) => setTopicForm({ ...topicForm, date_started: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" htmlFor="topic-target-date">Target Completion</label>
                    <input
                      id="topic-target-date"
                      type="date"
                      className="form-control"
                      value={topicForm.target_completion_date}
                      onChange={(e) => setTopicForm({ ...topicForm, target_completion_date: e.target.value })}
                    />
                  </div>
                  <div className="form-group" style={{ margin: 0 }}>
                    <label className="form-label" htmlFor="topic-actual-date">Actual Completion</label>
                    <input
                      id="topic-actual-date"
                      type="date"
                      className="form-control"
                      value={topicForm.actual_completion_date}
                      onChange={(e) => setTopicForm({ ...topicForm, actual_completion_date: e.target.value })}
                    />
                  </div>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="topic-learned">What I Learned</label>
                  <textarea
                    id="topic-learned"
                    rows={2}
                    className="form-control"
                    placeholder="Document specific concepts mastered..."
                    value={topicForm.what_i_learned}
                    onChange={(e) => setTopicForm({ ...topicForm, what_i_learned: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="topic-need">What I Still Need to Learn</label>
                  <textarea
                    id="topic-need"
                    rows={2}
                    className="form-control"
                    placeholder="Remaining questions or advanced topics..."
                    value={topicForm.what_i_still_need_to_learn}
                    onChange={(e) => setTopicForm({ ...topicForm, what_i_still_need_to_learn: e.target.value })}
                  />
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label" htmlFor="topic-next">Next Learning Action</label>
                  <input
                    id="topic-next"
                    type="text"
                    className="form-control"
                    placeholder="Immediate next step or practical assignment"
                    value={topicForm.next_learning_action}
                    onChange={(e) => setTopicForm({ ...topicForm, next_learning_action: e.target.value })}
                  />
                </div>
              </div>

              <div className="modal-footer">
                <button type="button" className="btn btn-secondary" onClick={() => setShowTopicModal(false)}>
                  Cancel
                </button>
                <button type="submit" className="btn btn-primary" disabled={savingModal}>
                  {savingModal ? 'Saving...' : selectedTopic ? 'Save Changes' : 'Add Topic'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
