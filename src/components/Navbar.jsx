import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import logoIcon from '../assets/figma/logo-icon.svg';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';

export default function Navbar() {
  const { isAuthenticated, logout } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const [menuOpen, setMenuOpen] = useState(false);

  const handleLogout = () => {
    logout();
    setMenuOpen(false);
    showToast('Successfully logged out', 'info');
    navigate('/');
  };

  const closeMenu = () => setMenuOpen(false);

  return (
    <header className="site-navbar">
      <div className="container site-navbar-inner">
        <Link to="/" className="brand-link" onClick={closeMenu}>
          <span className="brand-icon-wrap">
            <img src={logoIcon} alt="Blogify logo" />
          </span>
          <span className="brand-text">Blogify</span>
        </Link>

        <nav className="site-nav-desktop" aria-label="Main navigation">
          <NavLink
            to="/"
            end
            className={({ isActive }) =>
              `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/posts"
            className={({ isActive }) =>
              `site-nav-link ${isActive ? 'site-nav-link-active' : ''}`
            }
          >
            Posts
          </NavLink>

          {isAuthenticated ? (
            <div className="site-nav-auth-group">
              <Link to="/admin" className="btn-nav-primary">
                Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-nav-ghost"
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="btn-nav-primary">
              Login
            </Link>
          )}
        </nav>

        <button
          type="button"
          className="mobile-menu-toggle"
          aria-label="Toggle navigation menu"
          aria-expanded={menuOpen}
          onClick={() => setMenuOpen((prev) => !prev)}
        >
          <span className={`hamburger-bar ${menuOpen ? 'open-1' : ''}`} />
          <span className={`hamburger-bar ${menuOpen ? 'open-2' : ''}`} />
          <span className={`hamburger-bar ${menuOpen ? 'open-3' : ''}`} />
        </button>
      </div>

      {menuOpen && (
        <div className="site-nav-mobile">
          <NavLink
            to="/"
            end
            onClick={closeMenu}
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`
            }
          >
            Home
          </NavLink>
          <NavLink
            to="/posts"
            onClick={closeMenu}
            className={({ isActive }) =>
              `mobile-nav-link ${isActive ? 'mobile-nav-link-active' : ''}`
            }
          >
            Posts
          </NavLink>
          {isAuthenticated ? (
            <>
              <Link
                to="/admin"
                onClick={closeMenu}
                className="btn-nav-primary mobile-nav-btn"
              >
                Admin Dashboard
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                className="btn-outline mobile-nav-btn"
              >
                Logout
              </button>
            </>
          ) : (
            <Link
              to="/login"
              onClick={closeMenu}
              className="btn-nav-primary mobile-nav-btn"
            >
              Login
            </Link>
          )}
        </div>
      )}
    </header>
  );
}
