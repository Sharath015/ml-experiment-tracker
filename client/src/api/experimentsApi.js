// Centralized base URL for the Express backend API
const API_BASE_URL = 'http://localhost:5000/api';

/**
 * Shared fetch wrapper that handles JSON parsing and throws
 * readable error messages when the API returns a non-2xx status.
 */
async function request(endpoint, options = {}) {
  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    headers: {
      'Content-Type': 'application/json',
      ...options.headers,
    },
    ...options,
  });

  // Parse JSON response body safely (some responses might have empty bodies)
  const data = await response.json().catch(() => ({}));

  if (!response.ok) {
    throw new Error(data.message || `Request failed with status ${response.status}`);
  }

  return data;
}

/**
 * Fetch all experiments with optional status and search query parameters.
 */
export function fetchExperiments({ status = '', search = '', sortBy = '' } = {}) {
  const params = new URLSearchParams();

  if (status && status !== 'All') {
    params.set('status', status);
  }

  if (search.trim()) {
    params.set('search', search.trim());
  }

  if (sortBy) {
    params.set('sort', sortBy);
  }

  const queryString = params.toString();
  return request(`/experiments${queryString ? `?${queryString}` : ''}`);
}

/**
 * Fetch aggregate KPI metrics (total, production count, best & average accuracy).
 */
export function fetchSummary() {
  return request('/experiments/summary');
}

/**
 * Fetch a single experiment by ID.
 */
export function fetchExperimentById(id) {
  return request(`/experiments/${id}`);
}

/**
 * Create a new experiment record.
 */
export function createExperiment(experimentData) {
  return request('/experiments', {
    method: 'POST',
    body: JSON.stringify(experimentData),
  });
}

/**
 * Partially update an existing experiment (fields or status).
 */
export function updateExperiment(id, updates) {
  return request(`/experiments/${id}`, {
    method: 'PATCH',
    body: JSON.stringify(updates),
  });
}

/**
 * Delete an experiment by ID.
 */
export function deleteExperiment(id) {
  return request(`/experiments/${id}`, {
    method: 'DELETE',
  });
}
