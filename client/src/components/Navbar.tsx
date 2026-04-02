import { Link, useLocation } from 'react-router-dom';
import '../styles/navbar.css';

export default function Navbar() {
  const location = useLocation();
  
  return (
    <nav className="navbar">
      <div className="nav-container">
        <Link to="/" className="logo">🎬 Movie Media</Link>
        <ul className="nav-links">
          <li>
            <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
              Home
            </Link>
          </li>
          <li>
            <Link 
              to="/movies" 
              className={location.pathname.startsWith('/movies') ? 'active' : ''}
            >
              Movies
            </Link>
          </li>
           <li>
            <Link 
              to="/upload" 
              className={location.pathname.startsWith('/upload') ? 'active' : ''}
            >
              Upload
            </Link>
          </li>
        </ul>
      </div>
    </nav>
  );
}
