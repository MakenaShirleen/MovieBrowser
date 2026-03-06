import React, { useState, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import { searchMovies, ApiError } from '../services/api';

function SearchPage() {
  const [searchParams] = useSearchParams();
  const query = searchParams.get('q') || '';
  
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    if (query) {
      fetchSearchResults(1, true);
    }
  }, [query]);

  const fetchSearchResults = async (page = currentPage, reset = false) => {
    if (page > 1) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    
    try {
      const data = await searchMovies(query, page);
      
      setMovies(prevMovies => 
        reset ? data.results : [...prevMovies, ...data.results]
      );
      setTotalPages(data.total_pages);
      setTotalResults(data.total_results);
      setCurrentPage(page);
      setError(null);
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
      setLoadingMore(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    fetchSearchResults(1, true);
  };

  const handleLoadMore = () => {
    if (currentPage < totalPages && !loadingMore) {
      fetchSearchResults(currentPage + 1, false);
    }
  };

  if (loading) {
    return (
      <div className="search-page">
        <div className="search-header">
          <h1>Searching for "{query}"</h1>
          <div className="search-stats-skeleton"></div>
        </div>
        <div className="movies-grid">
          {[...Array(20)].map((_, index) => (
            <MovieCardSkeleton key={index} />
          ))}
        </div>
      </div>
    );
  }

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
        <h1>Search Results for "{query}"</h1>
        <p className="search-stats">
          Found {totalResults.toLocaleString()} movies
          {totalPages > 1 && ` • Page ${currentPage} of ${totalPages}`}
        </p>
      </div>

      {movies.length === 0 ? (
        <div className="no-results">
          <div className="no-results-icon">🔍</div>
          <h2>No movies found</h2>
          <p>We couldn't find any movies matching "{query}"</p>
          <p className="no-results-tip">Try different keywords or check your spelling</p>
          <button onClick={() => window.history.back()} className="back-btn">
            ← Go Back
          </button>
        </div>
      ) : (
        <>
          <div className="movies-grid">
            {movies.map(movie => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>

          {currentPage < totalPages && (
            <div className="load-more-container">
              <button 
                onClick={handleLoadMore}
                disabled={loadingMore}
                className="load-more-btn"
              >
                {loadingMore ? (
                  <>
                    <span className="spinner-small"></span>
                    Loading more...
                  </>
                ) : (
                  'Load More Results →'
                )}
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export default SearchPage;