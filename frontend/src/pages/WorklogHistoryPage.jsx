import React, { useCallback, useEffect, useState } from 'react';
import {
  Search,
  Download,
  FileSpreadsheet,
  Edit2,
  Trash2,
  Eye,
  X,
  AlertTriangle,
  CheckCircle2,
} from 'lucide-react';
import {
  apiGetWorklogs,
  apiDeleteWorklog,
  apiGetCategories,
  getExportCsvUrl,
  getExportExcelUrl,
  downloadExport,
} from '../api';
import { useAuth } from '../context/useAuth';
import AddWorklogModal from '../components/AddWorklogModal';
import EmployeeSelector from '../components/EmployeeSelector';

export default function WorklogHistoryPage({
  refreshToken = 0,
  onDataChanged,
  employees = [],
  selectedEmployeeId = '',
  onSelectEmployee,
}) {
  const { isManager } = useAuth();
  const [worklogs, setWorklogs] = useState([]);
  const [totalEntries, setTotalEntries] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [feedback, setFeedback] = useState(null);
  const [exportingFormat, setExportingFormat] = useState(null);

  // Filters state
  const [search, setSearch] = useState('');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [status, setStatus] = useState('');
  const [section, setSection] = useState('');
  const [ordering, setOrdering] = useState('-date');

  // Server-side pagination state
  const [page, setPage] = useState(1);
  const pageSize = 15;

  // Modals state
  const [selectedLogForView, setSelectedLogForView] = useState(null);
  const [selectedLogForEdit, setSelectedLogForEdit] = useState(null);
  const [showEditModal, setShowEditModal] = useState(false);

  const fetchWorklogs = useCallback(async () => {
    if (startDate && endDate && endDate < startDate) {
      setError('End date cannot be earlier than start date.');
      setLoading(false);
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const data = await apiGetWorklogs({
        search,
        start_date: startDate,
        end_date: endDate,
        category,
        priority,
        status,
        section,
        ordering,
        page,
        page_size: pageSize,
        user_id: isManager && selectedEmployeeId ? selectedEmployeeId : undefined,
      });
      if (Array.isArray(data)) {
        setWorklogs(data);
        setTotalEntries(data.length);
      } else {
        setWorklogs(data?.results || []);
        setTotalEntries(data?.count ?? 0);
      }
    } catch (err) {
      console.error(err);
      setError(err.message || 'Failed to fetch worklog history.');
    } finally {
      setLoading(false);
    }
  }, [search, startDate, endDate, category, priority, status, section, ordering, page, isManager, selectedEmployeeId]);

  useEffect(() => {
    let active = true;
    apiGetCategories()
      .then((c) => {
        if (active) setCategories(c || []);
      })
      .catch((e) => console.error(e));
    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;
    const timer = setTimeout(() => {
      if (active) {
        fetchWorklogs();
      }
    }, 0);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [fetchWorklogs, refreshToken]);

  const handleFilterChange = (setter) => (value) => {
    setter(value);
    setPage(1);
  };

  const handleDelete = async (id) => {
    if (isManager) return;
    if (window.confirm('Are you sure you want to delete this worklog record?')) {
      setError(null);
      try {
        await apiDeleteWorklog(id);
        setFeedback('Worklog record deleted.');
        await fetchWorklogs();
        onDataChanged?.();
      } catch (err) {
        setError(`Failed to delete: ${err.message}`);
      }
    }
  };

  const buildExportParams = () => ({
    search,
    start_date: startDate,
    end_date: endDate,
    category,
    priority,
    status,
    section,
    ordering,
    user_id: isManager && selectedEmployeeId ? selectedEmployeeId : undefined,
  });

  const handleExportCsv = async () => {
    setError(null);
    setFeedback(null);
    setExportingFormat('csv');
    try {
      await downloadExport(getExportCsvUrl(buildExportParams()), 'csv');
      setFeedback('CSV export downloaded.');
    } catch (err) {
      setError(`Failed to export CSV: ${err.message}`);
    } finally {
      setExportingFormat(null);
    }
  };

  const handleExportExcel = async () => {
    setError(null);
    setFeedback(null);
    setExportingFormat('xlsx');
    try {
      await downloadExport(getExportExcelUrl(buildExportParams()), 'xlsx');
      setFeedback('Excel (.xlsx) export downloaded.');
    } catch (err) {
      setError(`Failed to export Excel: ${err.message}`);
    } finally {
      setExportingFormat(null);
    }
  };

  const resetFilters = () => {
    setSearch('');
    setStartDate('');
    setEndDate('');
    setCategory('');
    setPriority('');
    setStatus('');
    setSection('');
    setOrdering('-date');
    setPage(1);
  };

  const totalPages = Math.max(1, Math.ceil(totalEntries / pageSize));

  return (
    <div>
      {/* Title & Export Actions */}
      <div className="page-header-row" style={{ marginBottom: '20px' }}>
        <div>
          <h1 className="page-title">Worklog History & Archive</h1>
          <p className="page-subtitle">
            Full 12-column record view matching your Google Sheet with filtering and authenticated exports.
          </p>
        </div>

        <div className="page-header-actions">
          {isManager && onSelectEmployee && (
            <EmployeeSelector
              employees={employees}
              selectedEmployeeId={selectedEmployeeId}
              onChange={(val) => {
                onSelectEmployee(val);
                setPage(1);
              }}
              allowAll
            />
          )}
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            onClick={handleExportCsv}
            disabled={Boolean(exportingFormat)}
            title="Export filtered records to CSV"
          >
            <Download size={15} /> {exportingFormat === 'csv' ? 'Exporting...' : 'Export CSV'}
          </button>
          <button
            type="button"
            className="btn btn-primary btn-sm"
            onClick={handleExportExcel}
            disabled={Boolean(exportingFormat)}
            title="Export filtered records to formatted Excel (.xlsx)"
          >
            <FileSpreadsheet size={15} /> {exportingFormat === 'xlsx' ? 'Exporting...' : 'Export Excel'}
          </button>
        </div>
      </div>

      {error && (
        <div className="alert-banner alert-warning" role="alert">
          <AlertTriangle size={18} style={{ flexShrink: 0 }} />
          <span style={{ flex: 1 }}>{error}</span>
          <button type="button" className="btn btn-secondary btn-sm" onClick={fetchWorklogs}>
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

      {/* Filter Toolbar */}
      <div className="card" style={{ padding: '16px 20px', marginBottom: '20px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(175px, 1fr))', gap: '12px', alignItems: 'center' }}>
          <div style={{ position: 'relative' }}>
            <Search size={15} color="var(--text-muted)" style={{ position: 'absolute', left: '10px', top: '11px' }} />
            <input
              type="text"
              className="form-control"
              style={{ paddingLeft: '32px' }}
              placeholder="Search tasks or outcome..."
              value={search}
              onChange={(e) => handleFilterChange(setSearch)(e.target.value)}
            />
          </div>

          <select
            aria-label="Filter by category"
            className="form-control"
            value={category}
            onChange={(e) => handleFilterChange(setCategory)(e.target.value)}
          >
            <option value="">All Categories</option>
            {categories.map((c) => (
              <option key={c.id} value={c.name}>{c.name}</option>
            ))}
          </select>

          <select
            aria-label="Filter by priority"
            className="form-control"
            value={priority}
            onChange={(e) => handleFilterChange(setPriority)(e.target.value)}
          >
            <option value="">All Priorities</option>
            <option value="High">High</option>
            <option value="Medium">Medium</option>
            <option value="Low">Low</option>
          </select>

          <select
            aria-label="Filter by status"
            className="form-control"
            value={status}
            onChange={(e) => handleFilterChange(setStatus)(e.target.value)}
          >
            <option value="">All Statuses</option>
            <option value="Not Started">Not Started</option>
            <option value="In Progress">In Progress</option>
            <option value="Done">Done</option>
            <option value="Blocked">Blocked</option>
          </select>

          <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
            <input
              aria-label="Filter start date"
              type="date"
              className="form-control"
              style={{ padding: '7px 8px', fontSize: '0.8rem' }}
              value={startDate}
              onChange={(e) => handleFilterChange(setStartDate)(e.target.value)}
              title="Start date"
            />
            <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>-</span>
            <input
              aria-label="Filter end date"
              type="date"
              className="form-control"
              style={{ padding: '7px 8px', fontSize: '0.8rem' }}
              value={endDate}
              onChange={(e) => handleFilterChange(setEndDate)(e.target.value)}
              title="End date"
            />
          </div>
        </div>

        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '12px', fontSize: '0.78rem', color: 'var(--text-muted)' }}>
          <div>
            Showing <strong>{worklogs.length}</strong> of <strong>{totalEntries}</strong> matching records
          </div>
          <button type="button" onClick={resetFilters} className="btn-link-accent">
            Reset Filters
          </button>
        </div>
      </div>

      {/* 12-Column Table */}
      <div className="table-wrapper">
        <table className="table">
          <thead>
            <tr>
              <th onClick={() => handleFilterChange(setOrdering)(ordering === 'date' ? '-date' : 'date')} style={{ cursor: 'pointer' }}>
                1. Date {ordering === 'date' ? '▲' : ordering === '-date' ? '▼' : ''}
              </th>
              <th>2. Category</th>
              <th style={{ minWidth: '180px' }}>3. Tasks</th>
              <th style={{ minWidth: '220px' }}>4. Outcome</th>
              <th>5. Section</th>
              <th onClick={() => handleFilterChange(setOrdering)(ordering === 'priority' ? '-priority' : 'priority')} style={{ cursor: 'pointer' }}>
                6. Priority
              </th>
              <th>7. Status</th>
              <th>8. Planned</th>
              <th onClick={() => handleFilterChange(setOrdering)(ordering === 'start_time' ? '-start_time' : 'start_time')} style={{ cursor: 'pointer' }}>
                9. Start
              </th>
              <th>10. End</th>
              <th onClick={() => handleFilterChange(setOrdering)(ordering === 'total_actual_time' ? '-total_actual_time' : 'total_actual_time')} style={{ cursor: 'pointer' }}>
                11. Actual
              </th>
              <th style={{ minWidth: '160px' }}>12. Remarks</th>
              <th style={{ textAlign: 'center' }}>Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={13} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  Loading database records...
                </td>
              </tr>
            ) : worklogs.length === 0 ? (
              <tr>
                <td colSpan={13} style={{ textAlign: 'center', padding: '36px', color: 'var(--text-muted)' }}>
                  No worklog entries match the selected filters.
                </td>
              </tr>
            ) : (
              worklogs.map((log) => (
                <tr key={log.id}>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: '500' }}>{log.date}</td>
                  <td>
                    <span className="badge badge-category" style={{ whiteSpace: 'nowrap' }}>
                      {log.category}
                    </span>
                  </td>
                  <td style={{ fontWeight: '500' }}>{log.tasks}</td>
                  <td style={{ fontSize: '0.825rem', color: 'var(--text-main)' }}>
                    <div style={{ maxHeight: '48px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {log.outcome}
                    </div>
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{log.section || '—'}</td>
                  <td>
                    <span className={`badge badge-${log.priority.toLowerCase()}`}>{log.priority}</span>
                  </td>
                  <td>
                    <span className={`badge badge-${log.status.toLowerCase().replace(' ', '-')}`}>
                      {log.status}
                    </span>
                  </td>
                  <td style={{ whiteSpace: 'nowrap' }}>{log.planned_time_display}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{log.start_time ? log.start_time.substring(0, 5) : '—'}</td>
                  <td style={{ whiteSpace: 'nowrap' }}>{log.end_time ? log.end_time.substring(0, 5) : '—'}</td>
                  <td style={{ whiteSpace: 'nowrap', fontWeight: '600' }}>
                    {log.actual_time_display}
                    {log.is_manual_time && <span style={{ color: 'var(--warning-text)', marginLeft: '3px' }}>*</span>}
                  </td>
                  <td style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
                    <div style={{ maxHeight: '42px', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {log.remarks || '—'}
                    </div>
                  </td>
                  <td style={{ whiteSpace: 'nowrap', textAlign: 'center' }}>
                    <div style={{ display: 'inline-flex', gap: '4px' }}>
                      <button
                        type="button"
                        className="btn btn-secondary btn-sm"
                        onClick={() => setSelectedLogForView(log)}
                        style={{ padding: '4px 6px' }}
                        title="View Full Details"
                      >
                        <Eye size={14} />
                      </button>
                      {!isManager && (
                        <>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => {
                              setSelectedLogForEdit(log);
                              setShowEditModal(true);
                            }}
                            style={{ padding: '4px 6px' }}
                            title="Edit Record"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            type="button"
                            className="btn btn-secondary btn-sm"
                            onClick={() => handleDelete(log.id)}
                            style={{ padding: '4px 6px', color: 'var(--danger-text)' }}
                            title="Delete Record"
                          >
                            <Trash2 size={14} />
                          </button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '16px', padding: '0 4px', fontSize: '0.85rem' }}>
        <span style={{ color: 'var(--text-muted)' }}>
          Page {page} of {totalPages}
        </span>
        <div style={{ display: 'flex', gap: '6px' }}>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page <= 1}
            onClick={() => setPage(page - 1)}
          >
            Previous
          </button>
          <button
            type="button"
            className="btn btn-secondary btn-sm"
            disabled={page >= totalPages}
            onClick={() => setPage(page + 1)}
          >
            Next
          </button>
        </div>
      </div>

      {/* Detail Modal */}
      {selectedLogForView && (
        <div className="modal-backdrop" onClick={() => setSelectedLogForView(null)}>
          <div className="modal-card" onClick={(e) => e.stopPropagation()}>
            <div className="modal-header">
              <span className="card-title">Full Worklog Details</span>
              <button type="button" onClick={() => setSelectedLogForView(null)} className="modal-close-btn" aria-label="Close">
                <X size={18} />
              </button>
            </div>
            <div className="modal-body" style={{ display: 'flex', flexDirection: 'column', gap: '14px', fontSize: '0.9rem' }}>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Date & Category:</span>
                <div style={{ fontWeight: '600' }}>{selectedLogForView.date} • {selectedLogForView.category}</div>
              </div>
              <div>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Tasks:</span>
                <div style={{ fontWeight: '600', color: 'var(--text-main)' }}>{selectedLogForView.tasks}</div>
              </div>
              <div className="glass-inset-panel" style={{ padding: '12px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Outcome:</span>
                <div style={{ marginTop: '2px', color: 'var(--text-main)', lineHeight: '1.6' }}>{selectedLogForView.outcome}</div>
              </div>
              <div className="form-grid-2">
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Section:</span>
                  <div>{selectedLogForView.section || '—'}</div>
                </div>
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Priority & Status:</span>
                  <div>{selectedLogForView.priority} • {selectedLogForView.status}</div>
                </div>
              </div>
              <div className="glass-inset-panel" style={{ padding: '12px' }}>
                <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Time Tracking:</span>
                <div style={{ display: 'flex', gap: '16px', flexWrap: 'wrap', marginTop: '4px', fontSize: '0.85rem' }}>
                  <span>Timeline: {selectedLogForView.start_time?.substring(0, 5) || '--:--'} - {selectedLogForView.end_time?.substring(0, 5) || '--:--'}</span>
                  <span>Actual: {selectedLogForView.actual_time_display}</span>
                  <span>Planned: {selectedLogForView.planned_time_display}</span>
                  <span>Diff: {selectedLogForView.difference_display}</span>
                </div>
              </div>
              {selectedLogForView.remarks && (
                <div>
                  <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Remarks / Next Steps:</span>
                  <div style={{ marginTop: '2px', color: 'var(--text-main)' }}>{selectedLogForView.remarks}</div>
                </div>
              )}
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={() => setSelectedLogForView(null)}>
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Edit Modal */}
      {showEditModal && (
        <AddWorklogModal
          isOpen={showEditModal}
          onClose={() => {
            setShowEditModal(false);
            setSelectedLogForEdit(null);
          }}
          onSuccess={() => {
            setFeedback('Worklog record updated.');
            fetchWorklogs();
            onDataChanged?.();
          }}
          initialData={selectedLogForEdit}
        />
      )}
    </div>
  );
}
