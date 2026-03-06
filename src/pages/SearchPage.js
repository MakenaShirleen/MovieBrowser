import React, { useState, useEffect, useCallback, useRef } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import Pagination from '../components/Pagination';
import useDebounce from '../hooks/useDebounce';
import { searchMovies, ApiError } from '../services/api';

function SearchPage() {
  const [searchParams, setSearchParams] = useSearchParams();
  const navigate = useNavigate();
  const query = searchParams.get('q') || '';
  const page = parseInt(searchParams.get('page') || '1');
  
  const [searchInput, setSearchInput] = useState(query);
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [searchHistory, setSearchHistory] = useState([]);
  
  const debouncedSearch = useDebounce(searchInput, 500); // 500ms debounce
  const isFirstRender = useRef(true);

  // Load search history from localStorage
  useEffect(() => {
    const saved = localStorage.getItem('searchHistory');
    if (saved) {
      setSearchHistory(JSON.parse(saved).slice(0, 10));
    }
  }, []);

  // Save search history to localStorage
  useEffect(() => {
    if (searchHistory.length > 0) {
      localStorage.setItem('searchHistory', JSON.stringify(searchHistory.slice(0, 10)));
    }
  }, [searchHistory]);

  // Update URL when debounced search changes
  useEffect(() => {
    if (isFirstRender.current) {
      isFirstRender.current = false;
      return;
    }

    if (debouncedSearch.trim()) {
      // Add to search history
      setSearchHistory(prev => {
        const newHistory = [debouncedSearch, ...prev.filter(s => s !== debouncedSearch)];
        return newHistory.slice(0, 10);
      });
      
      setSearchParams({ q: debouncedSearch, page: 1 });
    } else if (debouncedSearch === '') {
      navigate('/');
    }
  }, [debouncedSearch, setSearchParams, navigate]);

  // Fetch search results
  const fetchSearchResults = useCallback(async (searchQuery, pageNum) => {
    if (!searchQuery.trim()) {
      setMovies([]);
      setLoading(false);
      return;
    }

    setLoading(true);
    setError(null);
    
    try {
      const data = await searchMovies(searchQuery, pageNum);
      setMovies(data.results);
      setTotalPages(data.total_pages);
      setTotalResults(data.total_results);
      
      // Scroll to top
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      let errorMessage = 'Failed to search movies.';
      
      if (err instanceof ApiError) {
        if (err.status === 0) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (err.status === 401) {
          errorMessage = 'API key error. Please try again later.';
        } else if (err.status === 429) {
          errorMessage = 'Too many requests. Please wait a moment and try again.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError({ message: errorMessage, details: err });
      console.error('Error searching movies:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (query) {
      fetchSearchResults(query, page);
    }
  }, [query, page, fetchSearchResults]);

  const handlePageChange = (newPage) => {
    setSearchParams({ q: query, page: newPage });
  };

  const handleRetry = () => {
    fetchSearchResults(query, page);
  };

  const handleSearchInputChange = (e) => {
    setSearchInput(e.target.value);
  };

  const handleHistoryClick = (historyQuery) => {
    setSearchInput(historyQuery);
  };

  const clearSearchHistory = () => {
    setSearchHistory([]);
    localStorage.removeItem('searchHistory');
  };

  // Show loading state
  if (loading && !movies.length) {
    return (
      <div className="search-page">
        <div className="search-header">
          <h1>Search Movies</h1>
          <div className="search-box">
            <input
              type="text"
              value={searchInput}
              onChange={handleSearchInputChange}
              placeholder="Type to search..."
              className="search-input-large"
              autoFocus
            />
          </div>
          {query && (
            <div className="searching-indicator">
              Searching for "{query}"...
            </div>
          )}
        </div>
        
        <div className="movies-grid">
          {[...Array(20)].map((_, index) => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

  // Show error
  if (error) {
    return (
      <ErrorDisplay 
        message={error.message}
        onRetry={handleRetry}
        details={error.details?.stack}
      />
    );
  }

  return (
    <div className="search-page">
      <div className="search-header">
        <h1>Search Movies</h1>
        
        <div className="search-box">
          <input
            type="text"
            value={searchInput}
            onChange={handleSearchInputChange}
            placeholder="Search for movies..."
            className="search-input-large"
            autoFocus
          />
          {searchInput && (
            <button 
              className="clear-search"
              onClick={() => setSearchInput('')}
            >
              ✕
            </button>
          )}
        </div>

        {/* Search History */}
        {searchHistory.length > 0 && !query && (
          <div className="search-history">
            <div className="history-header">
              <span>Recent Searches</span>
              <button onClick={clearSearchHistory} className="clear-history">
                Clear
              </button>
            </div>
            <div className="history-tags">
              {searchHistory.map((item, index) => (
                <button
                  key={index}
                  onClick={() => handleHistoryClick(item)}
                  className="history-tag"
                >
                  {item} <span className="history-remove">✕</span>
                </button>
              ))}
            </div>
          </div>
        )}
      </div>

      {query && (
        <>
          <div className="search-results-header">
            <h2>Results for "{query}"</h2>
            <p className="search-stats">
              Found {totalResults.toLocaleString()} movies
              {totalPages > 1 && ` • Page ${page} of ${totalPages}`}
            </p>
          </div>

          {movies.length === 0 ? (
            <div className="no-results">
              <div className="no-results-icon">🔍</div>
              <h2>No movies found</h2>
              <p>We couldn't find any movies matching "{query}"</p>
              <p className="no-results-tip">Try different keywords or check your spelling</p>
            </div>
          ) : (
            <>
              <div className="movies-grid">
                {movies.map(movie => (
                  <MovieCard key={movie.id} movie={movie} />
                ))}
              </div>

              {totalPages > 1 && (
                <Pagination 
                  currentPage={page}
                  totalPages={totalPages}
                  onPageChange={handlePageChange}
                />
              )}
            </>
          )}
        </>
      )}
    </div>
  );
}

export default SearchPage;