import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { fetchPostById } from '../api/blogifyApi';
import { useAuth } from '../context/AuthContext';
import MarkdownContent from '../components/MarkdownContent';
import PostCard from '../components/PostCard';
import arrowLeftDark from '../assets/figma/arrow-left-dark.svg';
import userIcon from '../assets/figma/user.svg';
import calendarIcon from '../assets/figma/calendar.svg';
import fallbackPostImg from '../assets/figma/fallback-post.png';
import { formatCardDate } from '../utils/formatters';

export default function PostDetailPage() {
  const { id } = useParams();
  const { token, isAuthenticated } = useAuth();

  const [post, setPost] = useState(null);
  const [related, setRelated] = useState([]);
  const [heroImg, setHeroImg] = useState(fallbackPostImg);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();
    const loadPost = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchPostById(id, token, controller.signal);
        const fetchedPost = data?.post || data;
        setPost(fetchedPost);
        setHeroImg(fetchedPost?.image || fallbackPostImg);
        setRelated(Array.isArray(data?.related) ? data.related : []);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Post not found');
        }
      } finally {
        setLoading(false);
      }
    };

    loadPost();
    return () => controller.abort();
  }, [id, token]);

  if (loading) {
    return (
      <div className="post-detail-page">
        <div className="container post-detail-back-row">
          <Link to="/posts" className="btn-back-ghost">
            <img src={arrowLeftDark} alt="" />
            <span>Back to Posts</span>
          </Link>
        </div>
        <div className="article-container">
          <div className="skeleton-line skeleton-w-25" />
          <div className="skeleton-line skeleton-w-85 skeleton-h-xl" />
          <div className="skeleton-line skeleton-w-45" />
          <div className="skeleton-detail-hero" />
          <div className="skeleton-line skeleton-w-100" />
          <div className="skeleton-line skeleton-w-100" />
          <div className="skeleton-line skeleton-w-60" />
        </div>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="post-detail-page">
        <div className="container post-detail-back-row">
          <Link to="/posts" className="btn-back-ghost">
            <img src={arrowLeftDark} alt="" />
            <span>Back to Posts</span>
          </Link>
        </div>
        <div className="container">
          <div className="state-box">
            <h2 className="state-empty-title">Article not found</h2>
            <p className="state-muted-text">
              {error || 'The article you are looking for does not exist.'}
            </p>
            <Link to="/posts" className="btn-primary">
              Browse All Posts
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="post-detail-page">
      <div className="container post-detail-back-row">
        <Link to="/posts" className="btn-back-ghost">
          <img src={arrowLeftDark} alt="" />
          <span>Back to Posts</span>
        </Link>

        {isAuthenticated && (
          <Link to={`/admin/posts/${post.id}/edit`} className="btn-outline-sm">
            Edit Post
          </Link>
        )}
      </div>

      <article className="article-container">
        <div className="article-badges-row">
          {post.category && (
            <span className="article-category-pill">{post.category}</span>
          )}
          {post.status === 'Draft' && (
            <span className="status-badge status-draft">Draft</span>
          )}
        </div>

        <h1 className="article-title">{post.title}</h1>

        <div className="article-meta">
          <div className="article-meta-item">
            <img src={userIcon} alt="" />
            <span>{post.author || 'Admin'}</span>
          </div>
          <div className="article-meta-item">
            <img src={calendarIcon} alt="" />
            <span>{formatCardDate(post.createdAt)}</span>
          </div>
          {typeof post.views === 'number' && (
            <div className="article-meta-item">
              <span>• {post.views} views</span>
            </div>
          )}
        </div>

        <div className="article-hero-wrap">
          <img
            src={heroImg || fallbackPostImg}
            alt={post.title}
            className="article-hero-img"
            onError={() => setHeroImg(fallbackPostImg)}
          />
        </div>

        <MarkdownContent content={post.content} />
      </article>

      {related.length > 0 && (
        <section className="related-section">
          <div className="related-container">
            <h2 className="section-title">Related Posts</h2>
            <div className="posts-grid-2">
              {related.slice(0, 2).map((item) => (
                <PostCard key={item.id} post={item} />
              ))}
            </div>
          </div>
        </section>
      )}
    </div>
  );
}
