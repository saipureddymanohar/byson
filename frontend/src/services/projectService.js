import apiClient from './apiClient';

const CACHE_TTL_MS = 60_000;
const cache = new Map();
const inflight = new Map();

function buildParams({ category, featured } = {}) {
  const params = {};
  if (category && category !== 'all') params.category = category;
  if (featured) params.featured = 'true';
  return params;
}

function cacheKey(params) {
  return `${params.category || 'all'}|${params.featured || ''}`;
}

export function clearProjectsCache() {
  cache.clear();
  inflight.clear();
}

export const getProjects = async (opts = {}) => {
  const params = buildParams(opts);
  const key = cacheKey(params);

  const hit = cache.get(key);
  if (hit && Date.now() - hit.ts < CACHE_TTL_MS && !opts.fresh) {
    return hit.data;
  }

  if (!opts.fresh && inflight.has(key)) {
    return inflight.get(key);
  }

  const req = apiClient
    .get('/projects', { params })
    .then(({ data }) => {
      cache.set(key, { data, ts: Date.now() });
      return data;
    })
    .finally(() => {
      inflight.delete(key);
    });

  inflight.set(key, req);
  return req;
};

/** Warms the cache in the background without throwing if offline. */
export function prefetchProjects(opts = {}) {
  getProjects(opts).catch(() => {});
}

export const getProject = async (id) => {
  const { data } = await apiClient.get(`/projects/${id}`);
  return data;
};

// formData must include title, category, ... and images[] files
export const createProject = async (formData) => {
  const { data } = await apiClient.post('/projects', formData);
  clearProjectsCache();
  return data;
};

export const deleteProject = async (id) => {
  const { data } = await apiClient.delete(`/projects/${id}`);
  clearProjectsCache();
  return data;
};
