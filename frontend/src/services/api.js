import axios from 'axios';

// Base API configuration
const API_BASE_URL = process.env.REACT_APP_API_BASE_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000, // 30 seconds timeout
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('authToken');
    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// Response interceptor for error handling
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Handle unauthorized access
      localStorage.removeItem('authToken');
      window.location.href = '/';
    }
    return Promise.reject(error);
  }
);


// Authentication APIs
export const authAPI = {
  login: async (credentials) => {
    try {
      const response = await api.post('/auth/login', credentials);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Login failed');
    }
  },

  logout: async () => {
    try {
      await api.post('/auth/logout');
      localStorage.removeItem('authToken');
    } catch (error) {
      console.error('Logout error:', error);
    }
  },

  verifyToken: async () => {
    try {
      const response = await api.get('/auth/verify');
      return response.data;
    } catch (error) {
      throw new Error('Token verification failed');
    }
  },
};

// Animal Registration APIs
export const animalAPI = {
  register: async (animalData) => {
    try {
      const response = await api.post('/animals/register', animalData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Registration failed');
    }
  },

  search: async (searchParams) => {
    try {
      const response = await api.get('/animals/search', { params: searchParams });
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Search failed');
    }
  },

  getById: async (animalId) => {
    try {
      const response = await api.get(`/animals/${animalId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Animal not found');
    }
  },

  getHistory: async (flwId) => {
    try {
      const response = await api.get(`/animals/history/${flwId}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch history');
    }
  },

  update: async (animalId, updateData) => {
    try {
      const response = await api.put(`/animals/${animalId}`, updateData);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Update failed');
    }
  },
};

// Breed Recognition APIs
export const breedAPI = {
  recognize: async (imageFile) => {
    try {
      const formData = new FormData();
      formData.append('image', imageFile);

      const response = await api.post('/breeds/recognize', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
        },
        timeout: 60000, // 60 seconds for AI processing
      });

      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Breed recognition failed');
    }
  },

  recognizeBase64: async (base64Image) => {
    try {
      const response = await api.post('/breeds/recognize-base64', {
        image: base64Image,
      }, {
        timeout: 60000, // 60 seconds for AI processing
      });

      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Breed recognition failed');
    }
  },

  getAllBreeds: async () => {
    try {
      const response = await api.get('/breeds/list');
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Failed to fetch breeds');
    }
  },

  getBreedInfo: async (breedName) => {
    try {
      const response = await api.get(`/breeds/info/${breedName}`);
      return response.data;
    } catch (error) {
      throw new Error(error.response?.data?.message || 'Breed information not found');
    }
  },
};

export default api;
