// frontend/src/api.js - Decoupled REST API Client for Laravel

const TOKEN_KEY = 'awstore_api_token';

export const getAuthToken = () => {
  return localStorage.getItem(TOKEN_KEY);
};

export const setAuthToken = (token) => {
  if (token) {
    localStorage.setItem(TOKEN_KEY, token);
  } else {
    localStorage.removeItem(TOKEN_KEY);
  }
};

export const removeAuthToken = () => {
  localStorage.removeItem(TOKEN_KEY);
};

// Auto-detect Laravel API base URL
export const getApiBase = () => {
  // Use explicit environment variable when deployed (e.g. Vercel)
  if (import.meta.env.VITE_API_URL) {
    return import.meta.env.VITE_API_URL.replace(/\/+$/, '');
  }

  // If Vite development server is running
  if (window.location.port === '5173' || window.location.port === '3000') {
    return '/api';
  }

  // If accessed directly via Laragon / Apache folder
  const path = window.location.pathname;
  if (path.includes('/awstore/')) {
    return '/awstore/api';
  }

  return '/api';
};

export const API_BASE = getApiBase();

export const getImgUrl = (filename) => {
  if (!filename) return '';
  if (filename.startsWith('http')) return filename;
  const clean = filename.replace(/^\/+/, '').replace(/^img\//, '');
  if (window.location.pathname.includes('/awstore/')) {
    return `/awstore/img/${clean}`;
  }
  return `./img/${clean}`;
};

export const fetchApi = async (endpoint, options = {}) => {
  const cleanEndpoint = endpoint.startsWith('/') ? endpoint : `/${endpoint}`;
  const url = `${API_BASE}${cleanEndpoint}`;

  const defaultHeaders = {
    'Accept': 'application/json',
  };

  if (!(options.body instanceof FormData)) {
    defaultHeaders['Content-Type'] = 'application/json';
  }

  // Inject Bearer token for decoupled architecture
  const token = getAuthToken();
  if (token) {
    defaultHeaders['Authorization'] = `Bearer ${token}`;
  }

  const config = {
    ...options,
    credentials: 'include', // Support session cookies as well
    headers: {
      ...defaultHeaders,
      ...options.headers,
    },
  };

  try {
    const response = await fetch(url, config);
    const data = await response.json().catch(() => null);

    if (!response.ok) {
      const errorMsg = data?.message || (data?.errors ? Object.values(data.errors).flat().join(', ') : `Request gagal (${response.status})`);
      const error = new Error(errorMsg);
      error.status = response.status;
      error.data = data;
      throw error;
    }

    return data;
  } catch (error) {
    console.error(`Laravel API Error on [${cleanEndpoint}]:`, error);
    throw error;
  }
};

export const formatRupiah = (number) => {
  if (number === null || number === undefined || isNaN(number)) return "Rp 0";
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(number);
};
