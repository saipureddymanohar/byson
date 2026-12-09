import apiClient from './apiClient';

export const submitInquiry = async (formData) => {
  const { data } = await apiClient.post('/inquiries', formData);
  return data;
};

export const getInquiries = async (status) => {
  const { data } = await apiClient.get('/inquiries', { params: status ? { status } : {} });
  return data;
};

export const updateInquiryStatus = async (id, status) => {
  const { data } = await apiClient.patch(`/inquiries/${id}/status`, { status });
  return data;
};
