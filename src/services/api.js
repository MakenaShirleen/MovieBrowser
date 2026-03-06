import axios from 'axios';
import freekeys from 'freekeys';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';

// API key will be set dynamically
let API_KEY = '';
let apiInitialized = false;

export const IMAGE_SIZES = {
  small: 'w200',
  medium: 'w500',
  large: 'w780',
  original: 'original'
};

// Custom error class for API errors
export class ApiError extends Error {
  constructor(message, status, data) {
    super(message);
    this.name = 'ApiError';
    this.status = status;
    this.data = data;
  }
}

// Initialize API key with retry logic
export const initApiKey = async (retryCount = 0) => {
  const maxRetries = 3;
  
  try {
    if (apiInitialized && API_KEY) {
      return true;
    }
    
    console.log('🔄 Initializing API key...');
    const keys = await freekeys();
    
    if (!keys || !keys.tmdb_key) {
      throw new Error('Failed to get TMDB key from freekeys');
    }
    
    API_KEY = keys.tmdb_key;
    apiInitialized = true;
    console.log('✅ TMDB API Key loaded successfully');
    return true;
    
  } catch (error) {
    console.error(`❌ Failed to load API key (attempt ${retryCount + 1}/${maxRetries + 1}):`, error);
    
    if (retryCount < maxRetries) {
      console.log(`🔄 Retrying in 1 second... (${retryCount + 1}/${maxRetries})`);
      await new Promise(resolve => setTimeout(resolve, 1000));
      return initApiKey(retryCount + 1);
    }
    
    throw new ApiError(
      'Failed to initialize API key. Please check your internet connection and try again.',
      500
    );
  }
};

// Create axios instance with timeout and retry logic
const createApiInstance = () => {
  return axios.create({
    baseURL: BASE_URL,
    timeout: 10000, // 10 second timeout
    params: {
      api_key: API_KEY,
      language: 'en-US'
    }
  });
};

// Generic API request with retry logic
const apiRequest = async (requestFn, retryCount = 0) => {
  const maxRetries = 2;
  
  try {
    if (!apiInitialized || !API_KEY) {
      await initApiKey();
    }
    
    const api = createApiInstance();
    const response = await requestFn(api);
    return response.data;
    
  } catch (error) {
    // Handle different types of errors
    if (error.response) {
      // Server responded with error status
      throw new ApiError(
        error.response.data?.status_message || 'Server error occurred',
        error.response.status,
        error.response.data
      );
    } else if (error.request) {
      // Request made but no response (network error)
      if (retryCount < maxRetries) {
        console.log(`🔄 Network error, retrying... (${retryCount + 1}/${maxRetries})`);
        await new Promise(resolve => setTimeout(resolve, 2000));
        return apiRequest(requestFn, retryCount + 1);
      }
      throw new ApiError(
        'Network error. Please check your internet connection.',
        0
      );
    } else {
      // Something else happened
      throw new ApiError(error.message || 'An unexpected error occurred');
    }
  }
};

// Get popular movies
export const getPopularMovies = async (page = 1) => {
  return apiRequest(async (api) => {
    return await api.get('/movie/popular', {
      params: { page }
    });
  });
};

// Search movies
export const searchMovies = async (query, page = 1) => {
  if (!query || query.trim() === '') {
    throw new ApiError('Search query cannot be empty');
  }
  
  return apiRequest(async (api) => {
    return await api.get('/search/movie', {
      params: {
        query: query.trim(),
        page,
        include_adult: false
      }
    });
  });
};

// Get movie details
export const getMovieDetails = async (movieId) => {
  if (!movieId) {
    throw new ApiError('Movie ID is required');
  }
  
  return apiRequest(async (api) => {
    return await api.get(`/movie/${movieId}`, {
      params: {
        append_to_response: 'credits,videos,similar'
      }
    });
  });
};

// Get image URL with fallback
export const getImageUrl = (path, size = IMAGE_SIZES.medium) => {
  if (!path) {
    // Return different placeholder based on size
    if (size === IMAGE_SIZES.small) {
      return 'https://via.placeholder.com/200x300?text=No+Poster';
    } else if (size === IMAGE_SIZES.medium) {
      return 'https://via.placeholder.com/500x750?text=No+Poster';
    } else {
      return 'https://via.placeholder.com/780x1170?text=No+Poster';
    }
  }
  return `${IMAGE_BASE_URL}${size}${path}`;
};