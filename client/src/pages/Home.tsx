import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import '../styles/dashboard.css';

export default function Home() {
  const [movieCount, setMovieCount] = useState(0);

  useEffect(() => {
    fetch('http://localhost:3000/api/movies/count')
      .then(res => res.json())
      .then(data => setMovieCount(data.count))
      .catch(err => console.error('Error fetching movie count:', err));
  }, []);

  return (
    <>
      <Navbar />
      <main className="home-page">
        <section className="hero">
          <h1>Welcome to Movie Media</h1>
          <p>Your ultimate destination for movie management</p>
        </section>

        <div className="container">
          <div className="stats-grid">
            <div className="stat-card">
              <div className="stat-number">{movieCount}</div>
              <div className="stat-label">Total Movies</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">24/7</div>
              <div className="stat-label">Availability</div>
            </div>
            <div className="stat-card">
              <div className="stat-number">HD</div>
              <div className="stat-label">Quality</div>
            </div>
          </div>

          <h2 className="section-title">Browse Content</h2>
          <div className="cards-grid">
            <div className="card" onClick={() => window.location.href = '/movies'}>
              <div className="card-icon">🎥</div>
              <h3>Movies</h3>
              <p>Explore our extensive collection of movies from various genres and eras.</p>
              <Link to="/movies" className="btn">Browse Movies</Link>
            </div>
            <div className="card">
              <div className="card-icon">⭐</div>
              <h3>Favorites</h3>
              <p>Quick access to your favorite movies in one convenient place.</p>
              <a href="#" className="btn">View Favorites</a>
            </div>
          </div>
        </div>
      </main>

      <Footer />
    </>
  );
}
