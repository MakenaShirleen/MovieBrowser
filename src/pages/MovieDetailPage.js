import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import LoadingSpinner from '../components/LoadingSpinner';
import ErrorDisplay from '../components/ErrorDisplay';
import { getMovieDetails, getImageUrl, IMAGE_SIZES, ApiError } from '../services/api';

function MovieDetailPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [retryCount, setRetryCount] = useState(0);

  useEffect(() => {
    fetchMovieDetails();
  }, [id, retryCount]);

  const fetchMovieDetails = async () => {
    setLoading(true);
    try {
      const data = await getMovieDetails(id);
      setMovie(data);
      setError(null);
    } catch (err) {
      let errorMessage = 'Failed to fetch movie details.';
      
      if (err instanceof ApiError) {
        if (err.status === 404) {
          errorMessage = 'Movie not found. It may have been removed.';
        } else if (err.status === 0) {
          errorMessage = 'Network error. Please check your internet connection.';
        } else if (err.status === 401) {
          errorMessage = 'API key error. Please try again later.';
        } else {
          errorMessage = err.message;
        }
      }
      
      setError({ message: errorMessage, details: err });
      console.error('Error fetching movie details:', err);
    } finally {
      setLoading(false);
    }
  };

  const handleRetry = () => {
    setRetryCount(prev => prev + 1);
  };

  if (loading) {
    return (
      <div className="movie-detail-loading">
        <div className="loading-skeleton">
          <div className="skeleton-backdrop"></div>
          <div className="skeleton-content">
            <div className="skeleton-poster-large"></div>
            <div className="skeleton-info">
              <div className="skeleton-title-large"></div>
              <div className="skeleton-meta"></div>
              <div className="skeleton-genres"></div>
              <div className="skeleton-overview"></div>
              <div className="skeleton-credits"></div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <ErrorDisplay 
        message={error?.message || 'Movie not found'}
        onRetry={handleRetry}
        details={error?.details?.stack}
      />
    );
  }

  const backdropUrl = getImageUrl(movie.backdrop_path, IMAGE_SIZES.large);
  const posterUrl = getImageUrl(movie.poster_path, IMAGE_SIZES.medium);
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  const runtime = movie.runtime ? `${movie.runtime} min` : 'N/A';
  
  const director = movie.credits?.crew.find(person => person.job === 'Director')?.name || 'Unknown';
  const cast = movie.credits?.cast.slice(0, 5) || [];
  const trailer = movie.videos?.results.find(video => video.type === 'Trailer' && video.site === 'YouTube');

  return (
    <div className="movie-detail-page">
      <div 
        className="movie-backdrop"
        style={{ backgroundImage: `url(${backdropUrl})` }}
      >
        <div className="backdrop-overlay"></div>
      </div>

      <div className="movie-detail-content">
        <div className="movie-poster-section">
          <img 
            src={posterUrl} 
            alt={movie.title}
            className="detail-poster"
            onError={(e) => {
              e.target.src = 'https://via.placeholder.com/300x450?text=No+Poster';
            }}
          />
        </div>

        <div className="movie-info-section">
          <h1 className="movie-title">{movie.title}</h1>
          {movie.tagline && <p className="movie-tagline">{movie.tagline}</p>}

          <div className="movie-meta">
            <span className="movie-year">📅 {releaseYear}</span>
            <span className="movie-rating">⭐ {rating}</span>
            <span className="movie-runtime">⏱️ {runtime}</span>
          </div>

          <div className="movie-genres">
            {movie.genres?.map(genre => (
              <span key={genre.id} className="genre-tag">{genre.name}</span>
            ))}
          </div>

          <div className="movie-overview">
            <h3>Overview</h3>
            <p>{movie.overview || 'No overview available.'}</p>
          </div>

          <div className="movie-credits">
            <div className="credit-item">
              <strong>Director:</strong> {director}
            </div>
            
            {cast.length > 0 && (
              <div className="credit-item">
                <strong>Cast:</strong> {cast.map(actor => actor.name).join(', ')}
              </div>
            )}
          </div>

          {trailer && (
            <a 
              href={`https://www.youtube.com/watch?v=${trailer.key}`}
              target="_blank"
              rel="noopener noreferrer"
              className="trailer-btn"
            >
              ▶ Watch Trailer
            </a>
          )}
        </div>
      </div>

      {movie.similar?.results.length > 0 && (
        <div className="similar-movies">
          <h2>Similar Movies</h2>
          <div className="similar-movies-grid">
            {movie.similar.results.slice(0, 6).map(similarMovie => (
              <Link key={similarMovie.id} to={`/movie/${similarMovie.id}`} className="similar-movie-card">
                <img 
                  src={getImageUrl(similarMovie.poster_path, IMAGE_SIZES.small)} 
                  alt={similarMovie.title}
                  onError={(e) => {
                    e.target.src = 'https://via.placeholder.com/150x225?text=No+Poster';
                  }}
                />
                <p>{similarMovie.title}</p>
              </Link>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

export default MovieDetailPage;