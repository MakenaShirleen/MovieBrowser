import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMovieDetails, getImageUrl, IMAGE_SIZES, initApiKey } from '../services/api';

function MovieDetailPage() {
  const { id } = useParams();
  const [movie, setMovie] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  const fetchMovieDetails = async () => {
    try {
      setLoading(true);
      await initApiKey();
      const data = await getMovieDetails(id);
      setMovie(data);
      setError(null);
    } catch (err) {
      setError('Failed to fetch movie details. Please try again.');
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="spinner"></div>
        <p>Loading movie details...</p>
      </div>
    );
  }

  if (error || !movie) {
    return (
      <div className="error-container">
        <p className="error-message">{error || 'Movie not found'}</p>
        <Link to="/" className="home-btn">Go Home</Link>
      </div>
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
            <span className="movie-year">{releaseYear}</span>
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