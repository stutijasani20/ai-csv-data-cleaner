// API Configuration
export const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

// Default settings
export const DEFAULT_MODEL = 'llama-3.3-70b';

// API Endpoints
export const API_ENDPOINTS = {
  analyze: `${API_BASE_URL}/analyze/`,
  models: `${API_BASE_URL}/models/`,
  apply: `${API_BASE_URL}/apply/`,
};