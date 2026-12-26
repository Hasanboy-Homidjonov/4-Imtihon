import { Link } from 'react-router-dom';
import logoIcon from '../assets/figma/logo-icon.svg';
import twitterIcon from '../assets/figma/social-twitter.svg';
import githubIcon from '../assets/figma/social-github.svg';
import linkedinIcon from '../assets/figma/social-linkedin.svg';
import { useAuth } from '../context/AuthContext';

export default function Footer() {
  const { isAuthenticated } = useAuth();

  return (
    <footer className="site-footer">
      <div className="container site-footer-inner">
        <div className="site-footer-grid">
          <div className="site-footer-brand-col">
            <Link to="/" className="brand-link">
              <span className="brand-icon-wrap">
                <img src={logoIcon} alt="Blogify logo" />
              </span>
              <span className="brand-text">Blogify</span>
            </Link>
            <p className="site-footer-desc">
              Create, read, and inspire. Discover amazing stories written by
              talented creators from around the world.
            </p>
          </div>

          <div className="site-footer-links-col">
            <h4 className="site-footer-heading">Quick Links</h4>
            <ul className="site-footer-list">
              <li>
                <Link to="/" className="site-footer-link">
                  Home
                </Link>
              </li>
              <li>
                <Link to="/posts" className="site-footer-link">
                  Posts
                </Link>
              </li>
              <li>
                <Link
                  to={isAuthenticated ? '/admin' : '/login'}
                  className="site-footer-link"
                >
                  {isAuthenticated ? 'Dashboard' : 'Login'}
                </Link>
              </li>
            </ul>
          </div>

          <div className="site-footer-connect-col">
            <h4 className="site-footer-heading">Connect</h4>
            <div className="site-footer-socials">
              <a
                href="https://twitter.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="Twitter"
              >
                <img src={twitterIcon} alt="" />
              </a>
              <a
                href="https://github.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="GitHub"
              >
                <img src={githubIcon} alt="" />
              </a>
              <a
                href="https://linkedin.com"
                target="_blank"
                rel="noreferrer"
                className="social-icon-btn"
                aria-label="LinkedIn"
              >
                <img src={linkedinIcon} alt="" />
              </a>
            </div>
          </div>
        </div>

        <div className="site-footer-bottom">
          <p>© 2025 Blogify. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
