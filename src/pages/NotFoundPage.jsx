import { Link } from 'react-router-dom';

export default function NotFoundPage() {
  return (
    <div className="not-found-page">
      <div className="not-found-card">
        <span className="not-found-code text-gradient">404</span>
        <h1 className="not-found-title">Page Not Found</h1>
        <p className="not-found-desc">
          The page you are looking for might have been removed or is temporarily
          unavailable.
        </p>
        <div className="not-found-actions">
          <Link to="/" className="btn-primary">
            Back to Home
          </Link>
          <Link to="/posts" className="btn-outline">
            Explore Posts
          </Link>
        </div>
      </div>
    </div>
  );
}
