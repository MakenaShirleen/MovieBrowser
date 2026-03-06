import React from 'react';
import { Link } from 'react-router-dom';
import { useFavorites } from '../context/FavoritesContext';
import { getImageUrl, IMAGE_SIZES } from '../services/api';

function MovieCard({ movie, showFavorite = true }) {
  const { isFavorite, toggleFavorite } = useFavorites();
  
  const posterUrl = getImageUrl(movie.poster_path, IMAGE_SIZES.small);
  const releaseYear = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  const favorite = isFavorite(movie.id);

  const handleFavoriteClick = (e) => {
    e.preventDefault(); // Prevent navigation to movie detail
    e.stopPropagation(); // Stop event bubbling
    toggleFavorite(movie);
  };

  return (
    <div className="movie-card-wrapper">
      {showFavorite && (
        <button 
          onClick={handleFavoriteClick}
          className={`favorite-btn ${favorite ? 'active' : ''}`}
          aria-label={favorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {favorite ? '❤️' : '🤍'}
        </button>
      )}
      
      <Link to={`/movie/${movie.id}`} className="movie-card-link">
        <div className="movie-card">
          <div className="movie-poster">
            <img 
              src={posterUrl} 
              alt={movie.title}
              loading="lazy"
              onError={(e) => {
                e.target.src = 'https://via.placeholder.com/200x300?text=No+Poster';
              }}
            />
            <div className="movie-rating">
              ⭐ {rating}
            </div>
          </div>
          <div className="movie-info">
            <h3 className="movie-title">{movie.title}</h3>
            <p className="movie-year">{releaseYear}</p>
          </div>
        </div>
      </Link>
    </div>
  );
}

export default MovieCard;