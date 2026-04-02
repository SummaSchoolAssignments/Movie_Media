import { Link } from "react-router-dom";

interface MovieCardProps {
  id: number;
  title: string;
  poster: string;
  isEditMode: boolean;
  isSelected: boolean;
  onToggleSelect: (id: number) => void;
}

export default function MovieCard({ id, title, poster, isEditMode, isSelected }: MovieCardProps) {
  const cardContent = (
    <>
      <div className="movie-poster">
        <img src={poster} alt={`${title} poster`} loading="lazy" />
      </div>
      <div className="movie-content">
        <h2 className="movie-title">{title}</h2>
      </div>
    </>
  );

  return (
    <li className={`movie-card ${isEditMode ? "movie-card-editing" : ""} ${isSelected ? "movie-card-selected" : ""}`}>
      <Link to={`/movies/${id}`} className="movie-link">
        {cardContent}
      </Link>
    </li>
  );
}
