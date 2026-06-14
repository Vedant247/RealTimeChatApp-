export const API_BASE_URL = import.meta.env.VITE_API_URL || 'http://localhost:3000';

export const ROUTES = {
  HOME: '/',
  LOGIN: '/login',
  REGISTER: '/register',
  CHAT: '/chat',
};

export const STORAGE_KEYS = {
  TOKEN: 'chat_token',
  USER: 'chat_user',
};
