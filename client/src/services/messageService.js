import api from './api';

export async function getConversation(userId, params = {}) {
  const { data } = await api.get(`/api/messages/${userId}`, { params });
  return data.data;
}

export async function uploadImage(file) {
  const formData = new FormData();
  formData.append('image', file);

  const { data } = await api.post('/api/upload/image', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
  });

  return data.data.imageUrl;
}
