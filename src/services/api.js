import axios from 'axios';
import freekeys from 'freekeys';

const BASE_URL = 'https://api.themoviedb.org/3';
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/';

// API key will be set dynamically
let API_KEY = '';

export const IMAGE_SIZES = {
  small: 'w200',
  medium: 'w500',
  large: 'w780',
  original: 'original'
};

// Initialize API key
export const initApiKey = async () => {
  try {
    const keys = await freekeys();
    API_KEY = keys.tmdb_key;
    console.log('✅ TMDB API Key loaded successfully');
    return true;
  } catch (error) {
    console.error('❌ Failed to load API key:', error);
    return false;
  }
};

// Create axios instance with dynamic API key
const createApiInstance = () => {
  return axios.create({
    baseURL: BASE_URL,
    params: {
      api_key: API_KEY,
      language: 'en-US'
    }
  });
};

// Get popular movies
export const getPopularMovies = async (page = 1) => {
  try {
    if (!API_KEY) await initApiKey();
    const api = createApiInstance();
    const response = await api.get('/movie/popular', {
      params: { page }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching popular movies:', error);
    throw error;
  }
};

// Search movies
export const searchMovies = async (query, page = 1) => {
  try {
    if (!API_KEY) await initApiKey();
    const api = createApiInstance();
    const response = await api.get('/search/movie', {
      params: {
        query,
        page,
        include_adult: false
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error searching movies:', error);
    throw error;
  }
};

// Get movie details
export const getMovieDetails = async (movieId) => {
  try {
    if (!API_KEY) await initApiKey();
    const api = createApiInstance();
    const response = await api.get(`/movie/${movieId}`, {
      params: {
        append_to_response: 'credits,videos,similar'
      }
    });
    return response.data;
  } catch (error) {
    console.error('Error fetching movie details:', error);
    throw error;
  }
};

// Get image URL
export const getImageUrl = (path, size = IMAGE_SIZES.medium) => {
  if (!path) return 'https://via.placeholder.com/500x750?text=No+Poster';
  return `${IMAGE_BASE_URL}${size}${path}`;
};