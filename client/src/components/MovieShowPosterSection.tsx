interface MovieShowPosterSectionProps {
  title: string;
  poster: string;
  releaseDate: string;
  voteAverage: number;
}

export default function MovieShowPosterSection({ title, poster, releaseDate, voteAverage }: MovieShowPosterSectionProps) {
  return (
    <div className="movie-poster-section">
      {poster && (
        <div className="movie-poster">
          <img src={poster} alt={`${title} poster`} />
        </div>
      )}
      <div className="movie-metadata">
        <div className="metadata-item">
          <span className="label">Release Date:</span>
          <span className="value">{releaseDate ? new Date(releaseDate).toLocaleDateString() : "N/A"}</span>
        </div>
        {voteAverage && (
          <div className="metadata-item">
            <span className="label">Rating:</span>
            <span className="value rating">⭐ {voteAverage.toFixed(1)}/10</span>
          </div>
        )}
      </div>
    </div>
  );
}
