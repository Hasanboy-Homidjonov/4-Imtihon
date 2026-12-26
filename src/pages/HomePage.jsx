import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchPosts } from '../api/blogifyApi';
import { useAuth } from '../context/AuthContext';
import PostCard from '../components/PostCard';
import heroIllustration from '../assets/figma/hero-illustration.png';
import arrowRightWhite from '../assets/figma/arrow-right-white.svg';
import arrowRightDark from '../assets/figma/arrow-right-dark.svg';
import fastIcon from '../assets/figma/feature-fast.svg';
import secureIcon from '../assets/figma/feature-secure.svg';
import manageIcon from '../assets/figma/feature-manage.svg';

const FEATURES = [
  {
    icon: fastIcon,
    title: 'Fast',
    description:
      'Lightning-fast performance with modern web technologies for the best reading experience.',
  },
  {
    icon: secureIcon,
    title: 'Secure',
    description:
      'Your data is protected with industry-standard security practices and encryption.',
  },
  {
    icon: manageIcon,
    title: 'Easy to Manage',
    description:
      'Intuitive admin dashboard makes content management effortless and enjoyable.',
  },
];

export default function HomePage() {
  const { isAuthenticated } = useAuth();
  const [latestPosts, setLatestPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const loadLatest = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchPosts(
          { page: 1, limit: 3 },
          null,
          controller.signal
        );
        setLatestPosts(Array.isArray(data?.posts) ? data.posts : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load latest posts');
        }
      } finally {
        setLoading(false);
      }
    };

    loadLatest();
    return () => controller.abort();
  }, [reloadKey]);

  return (
    <div className="home-page">
      {/* Hero Section */}
      <section className="hero-section">
        <div className="container hero-grid">
          <div className="hero-content">
            <h1 className="hero-title">
              <span>Create, Read,</span>
              <span className="text-gradient">Inspire.</span>
            </h1>
            <p className="hero-subtitle">
              Discover stories written by amazing people. Share your knowledge
              and inspire others with your unique perspective.
            </p>
            <div className="hero-actions">
              <Link to="/posts" className="btn-gradient-lg">
                <span>Explore Posts</span>
                <img src={arrowRightWhite} alt="" />
              </Link>
              <Link
                to={isAuthenticated ? '/admin' : '/login'}
                className="btn-outline-lg"
              >
                Get Started
              </Link>
            </div>
          </div>

          <div className="hero-visual">
            <div className="hero-illustration-card">
              <img
                src={heroIllustration}
                alt="Blogify storytelling illustration"
                className="hero-illustration-img"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Why Choose Blogify Section */}
      <section className="features-section">
        <div className="container">
          <div className="section-header-center">
            <h2 className="section-title">Why Choose Blogify?</h2>
            <p className="section-subtitle">
              Built with modern technologies and best practices to provide the
              best blogging experience.
            </p>
          </div>

          <div className="features-grid">
            {FEATURES.map((feature) => (
              <div key={feature.title} className="feature-card">
                <div className="feature-icon-box">
                  <img src={feature.icon} alt="" />
                </div>
                <h3 className="feature-card-title">{feature.title}</h3>
                <p className="feature-card-desc">{feature.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Latest Posts Section */}
      <section className="latest-section">
        <div className="container">
          <div className="latest-header">
            <div>
              <h2 className="section-title">Latest Posts</h2>
              <p className="section-subtitle-left">
                Check out our most recent articles
              </p>
            </div>
            <Link to="/posts" className="btn-view-all">
              <span>View All</span>
              <img src={arrowRightDark} alt="" />
            </Link>
          </div>

          {loading ? (
            <div className="posts-grid-3">
              {[1, 2, 3].map((item) => (
                <div key={item} className="post-card-skeleton">
                  <div className="skeleton-media" />
                  <div className="skeleton-body">
                    <div className="skeleton-line skeleton-w-35" />
                    <div className="skeleton-line skeleton-w-85 skeleton-h-lg" />
                    <div className="skeleton-line skeleton-w-100" />
                    <div className="skeleton-line skeleton-w-60" />
                  </div>
                </div>
              ))}
            </div>
          ) : error ? (
            <div className="state-box">
              <p className="state-error-text">{error}</p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setReloadKey((k) => k + 1)}
              >
                Try Again
              </button>
            </div>
          ) : latestPosts.length === 0 ? (
            <div className="state-box">
              <p className="state-muted-text">No posts published yet.</p>
            </div>
          ) : (
            <div className="posts-grid-3">
              {latestPosts.map((post) => (
                <PostCard key={post.id} post={post} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
