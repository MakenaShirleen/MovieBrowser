import React, { useState, useEffect, useCallback } from 'react';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import MovieCardSkeleton from '../components/MovieCardSkeleton';
import Pagination from '../components/Pagination';
import { getPopularMovies, ApiError } from '../services/api';

function HomePage() {
  const [movies, setMovies] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalResults, setTotalResults] = useState(0);

  const fetchPopularMovies = useCallback(async (page = 1) => {
    setLoading(true);
    setError(null);
    
    try {
      const data = await getPopularMovies(page);
      setMovies(data.results);
      setTotalPages(data.total_pages);
      setTotalResults(data.total_results);
      
      // Scroll to top when page changes
      window.scrollTo({ top: 0, behavior: 'smooth' });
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
    }
  }, []);

  useEffect(() => {
    fetchPopularMovies(currentPage);
  }, [currentPage, fetchPopularMovies]);

  const handlePageChange = (newPage) => {
    setCurrentPage(newPage);
  };

  const handleRetry = () => {
    fetchPopularMovies(currentPage);
  };

  // Show loading skeletons
  if (loading) {
    return (
      <div className="home-page">
        <div className="hero-section">
          <h1>Welcome to MovieBrowser</h1>
          <p>Discover the latest and greatest movies</p>
        </div>
        
        <div className="movies-section">
          <div className="section-header">
            <h2>Popular Movies</h2>
            <div className="results-count-skeleton"></div>
          </div>
          
          <div className="movies-grid">
            {[...Array(20)].map((_, index) => (
              <MovieCardSkeleton key={index} />
            ))}
          </div>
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
    <div className="home-page">
      <div className="hero-section">
        <h1>Welcome to MovieBrowser</h1>
        <p>Discover the latest and greatest movies</p>
      </div>

      <div className="movies-section">
        <div className="section-header">
          <h2>Popular Movies</h2>
          <span className="results-count">
            {totalResults.toLocaleString()} movies available
          </span>
        </div>
        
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

            <Pagination 
              currentPage={currentPage}
              totalPages={totalPages}
              onPageChange={handlePageChange}
            />
          </>
        )}
      </div>
    </div>
  );
}

export default HomePage;