import axios from 'axios';

const API_BASE = process.env.REACT_APP_API_URL || 'http://localhost:8000/api';

const api = axios.create({
  baseURL: API_BASE,
  headers: { 'Content-Type': 'application/json' },
  timeout: 120000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem('cm_token');
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

export const explainCode = async (code, language) => {
  const { data } = await api.post('/code/explain', { code, language });
  return data;
};

export const analyzeCode = async (code, language) => {
  const { data } = await api.post('/code/analyze', { code, language });
  return data;
};

export const detectLanguage = async (code) => {
  const { data } = await api.post('/code/detect-language', { code });
  return data;
};

export const generateInterviewQuestions = async (code, language) => {
  const { data } = await api.post('/code/interview', { code, language });
  return data;
};

export const generateQuiz = async (code, language) => {
  const { data } = await api.post('/code/quiz', { code, language });
  return data;
};

export const convertToNotes = async (code, language, explanation) => {
  const { data } = await api.post('/code/notes', { code, language, explanation });
  return data;
};

export const translateCode = async (code, language, targetLanguage) => {
  const { data } = await api.post('/code/translate', { code, language, target_language: targetLanguage });
  return data;
};

export const getBeginnerExplanation = async (code, language) => {
  const { data } = await api.post('/code/beginner', { code, language });
  return data;
};

export const saveCode = async (code, language, explanation = '') => {
  const { data } = await api.post('/code/save', { code, language, explanation });
  return data;
};

export const getHistory = async () => {
  const { data } = await api.get('/history/code');
  return data;
};

export const getHistoryItem = async (id) => {
  const { data } = await api.get(`/history/code/${id}`);
  return data;
};

export const deleteHistoryItem = async (id) => {
  const { data } = await api.delete(`/history/code/${id}`);
  return data;
};

export const getNotes = async () => {
  const { data } = await api.get('/history/notes');
  return data;
};

export const saveNote = async (title, content) => {
  const { data } = await api.post('/history/notes', { title, content });
  return data;
};

export const deleteNote = async (id) => {
  const { data } = await api.delete(`/history/notes/${id}`);
  return data;
};

export const getInterviews = async () => {
  const { data } = await api.get('/history/interview');
  return data;
};

export const register = async (username, email, password) => {
  const { data } = await api.post('/auth/register', { username, email, password });
  return data;
};

export const login = async (username, password) => {
  const { data } = await api.post('/auth/login', { username, password });
  return data;
};

export default api;
