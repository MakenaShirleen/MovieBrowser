import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import MovieCard from '../components/MovieCard';
import LoadingSpinner from '../components/LoadingSpinner';
import { useFavorites } from '../context/FavoritesContext';

function FavoritesPage() {
  const { favorites, loading, clearFavorites } = useFavorites();
  const [sortBy, setSortBy] = useState('added'); // 'added', 'title', 'rating', 'year'

  // Sort favorites based on selected option
  const getSortedFavorites = () => {
    const sorted = [...favorites];
    
    switch (sortBy) {
      case 'title':
        return sorted.sort((a, b) => a.title.localeCompare(b.title));
      case 'rating':
        return sorted.sort((a, b) => (b.vote_average || 0) - (a.vote_average || 0));
      case 'year':
        return sorted.sort((a, b) => {
          const yearA = a.release_date ? new Date(a.release_date).getFullYear() : 0;
          const yearB = b.release_date ? new Date(b.release_date).getFullYear() : 0;
          return yearB - yearA;
        });
      case 'added':
      default:
        return sorted.sort((a, b) => (b.addedAt || 0) - (a.addedAt || 0));
    }
  };

  if (loading) {
    return (
      <div className="favorites-page">
        <LoadingSpinner message="Loading favorites..." />
      </div>
    );
  }

  const sortedFavorites = getSortedFavorites();

  return (
    <div className="favorites-page">
      <div className="favorites-header">
        <h1>My Favorites ❤️</h1>
        <p>{favorites.length} {favorites.length === 1 ? 'movie' : 'movies'} saved</p>
        
        {favorites.length > 0 && (
          <div className="favorites-controls">
            <div className="sort-controls">
              <label>Sort by:</label>
              <select 
                value={sortBy} 
                onChange={(e) => setSortBy(e.target.value)}
                className="sort-select"
              >
                <option value="added">Recently Added</option>
                <option value="title">Title</option>
                <option value="rating">Rating</option>
                <option value="year">Release Year</option>
              </select>
            </div>
            
            <button onClick={clearFavorites} className="clear-favorites-btn">
              🗑️ Clear All
            </button>
          </div>
        )}
      </div>

      {favorites.length === 0 ? (
        <div className="no-favorites">
          <div className="no-favorites-icon">❤️</div>
          <h2>No favorites yet</h2>
          <p>Start adding movies to your favorites by clicking the ❤️ button on any movie!</p>
          <Link to="/" className="browse-btn">
            Browse Popular Movies
          </Link>
        </div>
      ) : (
        <>
          <div className="favorites-stats">
            <div className="stat-item">
              <span className="stat-value">{favorites.length}</span>
              <span className="stat-label">Total Favorites</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">
                {favorites.length > 0 
                  ? (favorites.reduce((acc, m) => acc + (m.vote_average || 0), 0) / favorites.length).toFixed(1)
                  : '0'}
              </span>
              <span className="stat-label">Avg Rating</span>
            </div>
            <div className="stat-item">
              <span className="stat-value">
                {[...new Set(favorites.map(m => m.release_date?.split('-')[0]))].filter(Boolean).length}
              </span>
              <span className="stat-label">Different Years</span>
            </div>
          </div>

          <div className="movies-grid">
            {sortedFavorites.map(movie => (
              <MovieCard key={movie.id} movie={movie} showFavorite={true} />
            ))}
          </div>
        </>
      )}
    </div>
  );
}

export default FavoritesPage;