import api from './api';

export async function getUsers() {
  const { data } = await api.get('/api/users');
  return data.data.users;
}
