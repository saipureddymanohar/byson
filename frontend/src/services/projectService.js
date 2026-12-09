import apiClient from './apiClient';

export const getProjects = async ({ category, featured } = {}) => {
  const params = {};
  if (category && category !== 'all') params.category = category;
  if (featured) params.featured = 'true';
  const { data } = await apiClient.get('/projects', { params });
  return data;
};

export const getProject = async (id) => {
  const { data } = await apiClient.get(`/projects/${id}`);
  return data;
};

// formData must include title, category, ... and images[] files
export const createProject = async (formData) => {
  const { data } = await apiClient.post('/projects', formData);
  return data;
};

export const deleteProject = async (id) => {
  const { data } = await apiClient.delete(`/projects/${id}`);
  return data;
};
