import axios from 'axios';

const API_URL = process.env.REACT_APP_BACKEND_URL;

const api = axios.create({
  baseURL: `${API_URL}/api`,
});

// Add auth token to requests
api.interceptors.request.use((config) => {
  const token = localStorage.getItem('token');
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle auth errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      localStorage.removeItem('token');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Story APIs
export const createStory = (data) => api.post('/stories', data);
export const getStories = () => api.get('/stories');
export const getStory = (id) => api.get(`/stories/${id}`);
export const updateStory = (id, data) => api.put(`/stories/${id}`, data);
export const deleteStory = (id) => api.delete(`/stories/${id}`);

// Audio APIs
export const generateAudio = (storyId) => api.post('/generate-audio', { story_id: storyId });
export const getAudioUrl = (filename) => `${API_URL}/api/audio/${filename}`;
export const getSharedAudio = (shareLink) => api.get(`/share/${shareLink}`);

// File upload
export const uploadTextFile = (file) => {
  const formData = new FormData();
  formData.append('file', file);
  return api.post('/upload-text', formData, {
    headers: { 'Content-Type': 'multipart/form-data' }
  });
};

export default api;
