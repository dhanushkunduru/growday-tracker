const rawConfiguredApiBaseUrl = (import.meta.env.VITE_API_BASE_URL || '').trim().replace(/\/+$/, '');
const API_BASE_URL =
  rawConfiguredApiBaseUrl ||
  (import.meta.env.DEV ? 'http://127.0.0.1:8001/api' : '');

if (import.meta.env.PROD && !rawConfiguredApiBaseUrl) {
  throw new Error('VITE_API_BASE_URL must be configured for production builds.');
}

export function getAuthToken() {
  return localStorage.getItem('token');
}

export function setAuthToken(token) {
  if (token) {
    localStorage.setItem('token', token);
  } else {
    localStorage.removeItem('token');
  }
}

function buildQuery(params = {}) {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value !== '') {
      searchParams.append(key, value);
    }
  });
  const queryString = searchParams.toString();
  return queryString ? `?${queryString}` : '';
}

function notifyUnauthorizedIfNeeded(endpoint, status, detailMessage, hadToken) {
  if (status === 401 && hadToken && !endpoint.startsWith('/auth/login/')) {
    window.dispatchEvent(
      new CustomEvent('auth:unauthorized', {
        detail: detailMessage || 'Your session expired. Please sign in again.',
      }),
    );
  }
}

const PUBLIC_AUTH_ENDPOINTS = new Set([
  '/auth/login/',
  '/auth/register/',
  '/auth/email-verification/',
  '/auth/email-verification-confirm/',
  '/auth/password-reset/',
  '/auth/password-reset-confirm/',
  '/auth/setup-status/',
]);

async function request(endpoint, options = {}) {
  const token = PUBLIC_AUTH_ENDPOINTS.has(endpoint) ? null : getAuthToken();
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Token ${token}` } : {}),
    ...options.headers,
  };

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return null;
  }

  const contentType = response.headers.get('content-type');
  let data;
  if (contentType && contentType.includes('application/json')) {
    data = await response.json();
  } else {
    data = await response.text();
  }

  if (!response.ok) {
    const errorMsg =
      data && typeof data === 'object'
        ? data.detail ||
          Object.entries(data)
            .map(([k, v]) => `${k}: ${Array.isArray(v) ? v.join(' ') : v}`)
            .join(', ')
        : response.statusText;
    notifyUnauthorizedIfNeeded(endpoint, response.status, errorMsg, Boolean(token));
    throw new Error(errorMsg || 'An error occurred');
  }

  return data;
}

// Auth API
export const apiLogin = (username, password) =>
  request('/auth/login/', {
    method: 'POST',
    body: JSON.stringify({ username, password }),
  });

export const apiRegister = (userData) =>
  request('/auth/register/', {
    method: 'POST',
    body: JSON.stringify(userData),
  });

export const apiRequestPasswordReset = (email) =>
  request('/auth/password-reset/', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

export const apiConfirmPasswordReset = (uid, token, newPassword) =>
  request('/auth/password-reset-confirm/', {
    method: 'POST',
    body: JSON.stringify({ uid, token, new_password: newPassword }),
  });

export const apiResendEmailVerification = (email) =>
  request('/auth/email-verification/', {
    method: 'POST',
    body: JSON.stringify({ email }),
  });

export const apiConfirmEmailVerification = (uid, token) =>
  request('/auth/email-verification-confirm/', {
    method: 'POST',
    body: JSON.stringify({ uid, token }),
  });

export const apiGetMe = () => request('/auth/me/');

export const apiLogout = () =>
  request('/auth/logout/', {
    method: 'POST',
  });

export const apiGetSetupStatus = () => request('/auth/setup-status/');

export const apiGetEmployees = () => request('/employees/');

// Categories API
export const apiGetCategories = () => request('/categories/');
export const apiCreateCategory = (categoryData) =>
  request('/categories/', {
    method: 'POST',
    body: JSON.stringify(categoryData),
  });

// Worklogs API
export const apiGetWorklogs = (params = {}) => request(`/worklogs/${buildQuery(params)}`);

export const apiCreateWorklog = (data) =>
  request('/worklogs/', {
    method: 'POST',
    body: JSON.stringify(data),
  });

export const apiUpdateWorklog = (id, data) =>
  request(`/worklogs/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(data),
  });

export const apiDeleteWorklog = (id) =>
  request(`/worklogs/${id}/`, {
    method: 'DELETE',
  });

export const apiCheckOverlaps = (dateStr, userId) =>
  request(`/worklogs/overlap_check/${buildQuery({ date: dateStr, user_id: userId })}`);

// Export URLs
export const getExportCsvUrl = (params = {}) =>
  `${API_BASE_URL}/worklogs/export_csv/${buildQuery(params)}`;

export const getExportExcelUrl = (params = {}) =>
  `${API_BASE_URL}/worklogs/export_excel/${buildQuery(params)}`;

function extractFilename(contentDisposition, fallbackName) {
  if (!contentDisposition) return fallbackName;
  const match = contentDisposition.match(/filename\*?=(?:UTF-8'')?"?([^";\n]+)"?/i);
  return match && match[1] ? match[1].trim() : fallbackName;
}

export const downloadExport = async (url, format) => {
  const token = getAuthToken();
  const response = await fetch(url, {
    headers: token ? { Authorization: `Token ${token}` } : {},
  });

  if (!response.ok) {
    let errorDetail = `Export failed (${response.status})`;
    const contentType = response.headers.get('content-type') || '';
    if (contentType.includes('application/json')) {
      try {
        const errData = await response.json();
        errorDetail = errData.detail || errorDetail;
      } catch {
        // ignore JSON parse error on failure payload
      }
    }
    notifyUnauthorizedIfNeeded('/worklogs/export/', response.status, errorDetail, Boolean(token));
    throw new Error(errorDetail);
  }

  const blob = await response.blob();
  const filename = extractFilename(
    response.headers.get('content-disposition'),
    `worklog_export.${format}`,
  );
  const objectUrl = window.URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = objectUrl;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.URL.revokeObjectURL(objectUrl);
};

// Learning Tracks & Topics API
export const apiGetLearningTracks = (userId) =>
  request(`/learning-tracks/${buildQuery({ user_id: userId })}`);

export const apiCreateLearningTrack = (trackData) =>
  request('/learning-tracks/', {
    method: 'POST',
    body: JSON.stringify(trackData),
  });

export const apiGetLearningTopics = (params = {}) =>
  request(`/learning-topics/${buildQuery(params)}`);

export const apiCreateLearningTopic = (topicData) =>
  request('/learning-topics/', {
    method: 'POST',
    body: JSON.stringify(topicData),
  });

export const apiUpdateLearningTopic = (id, topicData) =>
  request(`/learning-topics/${id}/`, {
    method: 'PATCH',
    body: JSON.stringify(topicData),
  });

export const apiDeleteLearningTopic = (id) =>
  request(`/learning-topics/${id}/`, {
    method: 'DELETE',
  });

// Dashboard Stats & Reports API
export const apiGetDashboardStats = (params = {}) =>
  request(`/dashboard/stats/${buildQuery(params)}`);

export const apiGetDailySummary = (dateStr, userId) =>
  request(`/reports/daily-summary/${buildQuery({ date: dateStr, user_id: userId })}`);

export const apiGetWeeklySummary = (startDateStr, userId) =>
  request(`/reports/weekly-summary/${buildQuery({ start_date: startDateStr, user_id: userId })}`);
