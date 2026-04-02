import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import Footer from "../components/Footer";
import MovieShowPosterSection from "../components/MovieShowPosterSection";
import MovieShowContentSection from "../components/MovieShowContentSection";
import "../styles/movie-show.css";

interface Movie {
  id: number;
  title: string;
  poster: string;
  overview: string;
  description?: string;
  language?: string;
  releaseDate: string;
  voteAverage: number;
  source: string;
}

export default function MovieShow() {
  const { id } = useParams();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  console.log(movie);
  useEffect(() => {
    fetch(`http://localhost:3000/api/movies/${id}`)
      .then((res) => res.json())
      .then((data) => {
        setMovie(data);
        setLoading(false);
      })
      .catch((err) => {
        console.error("Error fetching movie:", err);
        setLoading(false);
      });
  }, [id]);

  return (
    <>
      <Navbar />
      <main className="movie-show-page">
        <div className="container">
          {loading ? (
            <div className="loading">Loading...</div>
          ) : movie ? (
            <div className="movie-detail">
              <Link to="/movies" className="back-btn btn">
                Back to Movies
              </Link>
              <MovieShowPosterSection title={movie.title} poster={movie.poster} releaseDate={movie.releaseDate} voteAverage={movie.voteAverage} />
              <MovieShowContentSection title={movie.title} overview={movie.description || movie.overview} source={movie.source} movieId={movie.id} language={movie.language} />
            </div>
          ) : (
            <div className="empty-state">
              <div className="empty-state-icon">🎬</div>
              <h2>Movie Not Found</h2>
              <p>We could not find the movie you are looking for.</p>
              <Link to="/movies" className="btn">
                Back to Movies
              </Link>
            </div>
          )}
        </div>
      </main>

      <Footer />
    </>
  );
}
