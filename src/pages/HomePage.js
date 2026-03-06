import React, { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import { getPopularMovies, ApiError } from '../services/api';

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loadingMore, setLoadingMore] = useState(false);

  useEffect(() => {
    fetchPopularMovies();
  }, [currentPage]);

  const fetchPopularMovies = async () => {
    // If loading more, use loadingMore state instead of main loading
    if (currentPage > 1) {
      setLoadingMore(true);
    } else {
      setLoading(true);
    }
    
    try {
      const data = await getPopularMovies(currentPage);
      setMovies(prevMovies => 
        currentPage === 1 ? data.results : [...prevMovies, ...data.results]
      );
      setTotalPages(data.total_pages);
      setError(null);
    } catch (err) {
      let errorMessage = 'Failed to fetch movies.';
      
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
      console.error('Error fetching movies:', err);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  };

  const handleRetry = () => {
    setError(null);
    setCurrentPage(1);
    fetchPopularMovies();
  };

  const handleLoadMore = () => {
    if (currentPage < totalPages && !loadingMore) {
      setCurrentPage(prev => prev + 1);
    }
  };

  // Show loading skeletons for initial load
  if (loading) {
    return (
      <div className="home-page">
        <div className="hero-section">
          <h1>Welcome to MovieBrowser</h1>
          <p>Discover the latest and greatest movies</p>
          <div className="search-bar-skeleton"></div>
        </div>
        
        <div className="movies-section">
          <h2>Popular Movies</h2>
          <div className="movies-grid">
            {[...Array(20)].map((_, index) => (
              <MovieCardSkeleton key={index} />
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Show error display if there's an error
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
    <div className="home-page">
      <div className="hero-section">
        <h1>Welcome to MovieBrowser</h1>
        <p>Discover the latest and greatest movies</p>
      </div>

      <div className="movies-section">
        <h2>Popular Movies</h2>
        
        {movies.length === 0 ? (
          <div className="no-results">
            <p>No movies found. This is unexpected.</p>
            <button onClick={handleRetry} className="retry-btn">
              Try Again
            </button>
          </div>
        ) : (
          <>
            <div className="movies-grid">
              {movies.map(movie => (
                <MovieCard key={movie.id} movie={movie} />
              ))}
            </div>

            {/* Load More Button with Loading State */}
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
                    'Load More Movies →'
                  )}
                </button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}

export default HomePage;