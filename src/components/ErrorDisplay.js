import React from 'react';

function ErrorDisplay({ message, onRetry, details }) {
  return (
    <div className="error-container">
      <div className="error-icon">⚠️</div>
      <h2 className="error-title">Oops! Something went wrong</h2>
      <p className="error-message">{message}</p>
      {details && (
        <details className="error-details">
          <summary>Technical details</summary>
          <pre>{details}</pre>
        </details>
      )}
      {onRetry && (
        <button onClick={onRetry} className="retry-btn">
          🔄 Try Again
        </button>
      )}
      <button 
        onClick={() => window.location.href = '/'} 
        className="home-btn"
      >
        🏠 Go Home
      </button>
    </div>
  );
}

export default ErrorDisplay;