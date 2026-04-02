import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MovieCard from "../components/MovieCard";
import "../styles/movies.css";

interface Movie {
  id: number;
  title: string;
  poster: string;
}

export default function Movies() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [isEditMode, setIsEditMode] = useState(false);
  const [selectedMovieIds, setSelectedMovieIds] = useState<number[]>([]);
  const [isDeleting, setIsDeleting] = useState(false);

  useEffect(() => {
    fetch("http://localhost:3000/api/movies")
      .then((res) => res.json())
      .then((data) => {
        setMovies(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching movies:", err);
        setLoading(false);
      });
  }, []);

  const handleToggleEditMode = () => {
    setIsEditMode((prev) => {
      const next = !prev;
      if (!next) {
        setSelectedMovieIds([]);
      }
      return next;
    });
  };

  const handleToggleSelection = (movieId: number) => {
    setSelectedMovieIds((prev) => (prev.includes(movieId) ? prev.filter((id) => id !== movieId) : [...prev, movieId]));
  };

  const handleDeleteSelected = async () => {
    if (selectedMovieIds.length === 0 || isDeleting) {
      return;
    }

    setIsDeleting(true);

    try {
      await Promise.all(
        selectedMovieIds.map((movieId) =>
          fetch(`http://localhost:3000/api/movies/${movieId}`, {
            method: "DELETE",
          }).then((res) => {
            if (!res.ok) {
              throw new Error(`Failed to delete movie ${movieId}`);
            }
          }),
        ),
      );

      setMovies((prev) => prev.filter((movie) => !selectedMovieIds.includes(movie.id)));
      setSelectedMovieIds([]);
      setIsEditMode(false);
    } catch (err) {
      console.error("Error deleting selected movies:", err);
    } finally {
      setIsDeleting(false);
    }
  };

  return (
    <>
      <Navbar />
      <main className="movies-page">
        <div className="container">
          <div className="page-header">
            <h1>🎥 Movies Collection</h1>
            <p>Explore our extensive library of movies</p>
          </div>
          {!loading && movies.length > 0 && (
            <div className="page-actions">
              <button type="button" className="btn btn-edit" onClick={handleToggleEditMode}>
                {isEditMode ? "Cancel" : "Edit"}
              </button>
              {isEditMode && selectedMovieIds.length > 0 && (
                <button type="button" className="btn btn-delete" onClick={handleDeleteSelected} disabled={isDeleting}>
                  {isDeleting ? "Deleting..." : `Delete (${selectedMovieIds.length})`}
                </button>
              )}
            </div>
          )}
          {loading ? (
            <div className="loading">Loading...</div>
          ) : movies.length > 0 ? (
            <ul className="movies-grid">
              <li className="movie-card template">
                <Link to="/upload" className="movie-link">
                  <svg className="plus-icon" viewBox="0 0 100 100">
                    <path d="M40 10 H60 V40 H90 V60 H60 V90 H40 V60 H10 V40 H40 Z" className="plus-shape" />
                  </svg>
                  <div className="movie-content">
                    <h2 className="movie-title">Add New Movie</h2>
                  </div>
                </Link>
              </li>
              {movies.map((movie) => (
                <MovieCard key={movie.id} {...movie} isEditMode={isEditMode} isSelected={selectedMovieIds.includes(movie.id)} onToggleSelect={handleToggleSelection} />
              ))}
            </ul>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🎬</div>
              <h2>No Movies Found</h2>
              <p>There are currently no movies in the database.</p>
              <Link to="/" className="btn">
                Return Home
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
