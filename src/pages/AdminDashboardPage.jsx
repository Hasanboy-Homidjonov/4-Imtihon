import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  deletePost,
  fetchCategories,
  fetchDashboardStats,
} from '../api/blogifyApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import statPostsIcon from '../assets/figma/stat-posts.svg';
import statCategoriesIcon from '../assets/figma/stat-categories.svg';
import statViewsIcon from '../assets/figma/stat-views.svg';
import statUsersIcon from '../assets/figma/stat-users.svg';
import { formatCompactNumber, formatTableDate } from '../utils/formatters';

export default function AdminDashboardPage() {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [stats, setStats] = useState(null);
  const [categoriesCount, setCategoriesCount] = useState(3);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [targetDeletePost, setTargetDeletePost] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const controller = new AbortController();
    const loadDashboard = async () => {
      try {
        setLoading(true);
        setError('');
        const [statsRes, categoriesRes] = await Promise.all([
          fetchDashboardStats(token, controller.signal),
          fetchCategories(controller.signal).catch(() => []),
        ]);
        setStats(statsRes);
        if (Array.isArray(categoriesRes) && categoriesRes.length > 0) {
          setCategoriesCount(categoriesRes.length);
        }
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load dashboard statistics');
        }
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
    return () => controller.abort();
  }, [token, reloadKey]);

  const handleConfirmDelete = async () => {
    if (!targetDeletePost) return;
    try {
      setDeleting(true);
      await deletePost(targetDeletePost.id, token);
      showToast('Post deleted successfully', 'success');
      setTargetDeletePost(null);
      setReloadKey((k) => k + 1);
    } catch (err) {
      showToast(err.message || 'Failed to delete post', 'error');
    } finally {
      setDeleting(false);
    }
  };

  const recentPosts = Array.isArray(stats?.recentPosts) ? stats.recentPosts : [];

  const statCards = [
    {
      label: 'Total Posts',
      value: loading ? '—' : formatCompactNumber(stats?.totalPosts ?? 0),
      trend: '+12%',
      icon: statPostsIcon,
      bgClass: 'stat-icon-blue',
    },
    {
      label: 'Categories',
      value: loading ? '—' : String(categoriesCount),
      trend: '+2',
      icon: statCategoriesIcon,
      bgClass: 'stat-icon-purple',
    },
    {
      label: 'Total Views',
      value: loading ? '—' : formatCompactNumber(stats?.totalViews ?? 0),
      trend: '+23%',
      icon: statViewsIcon,
      bgClass: 'stat-icon-green',
    },
    {
      label: 'Active Users',
      value: loading
        ? '—'
        : `${stats?.published ?? 0} Pub / ${stats?.drafts ?? 0} Draft`,
      trend: '+8%',
      icon: statUsersIcon,
      bgClass: 'stat-icon-blue',
    },
  ];

  return (
    <div className="admin-dashboard-wrap">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Dashboard</h1>
          <p className="admin-page-subtitle">
            Welcome back! Here&apos;s an overview of your blog.
          </p>
        </div>
        <Link to="/admin/create" className="btn-primary">
          + New Post
        </Link>
      </div>

      {error && (
        <div className="state-box">
          <p className="state-error-text">{error}</p>
          <button
            type="button"
            className="btn-primary"
            onClick={() => setReloadKey((k) => k + 1)}
          >
            Retry
          </button>
        </div>
      )}

      {/* 4 Stat Cards */}
      <div className="stats-grid">
        {statCards.map((card) => (
          <div key={card.label} className="stat-card">
            <div className="stat-card-top">
              <div className={`stat-icon-box ${card.bgClass}`}>
                <img src={card.icon} alt="" />
              </div>
              <span className="stat-trend">{card.trend}</span>
            </div>
            <div className="stat-value">{card.value}</div>
            <div className="stat-label">{card.label}</div>
          </div>
        ))}
      </div>

      {/* Recent Posts Table */}
      <div className="admin-table-card">
        <div className="admin-table-header-row">
          <div>
            <h2 className="admin-card-title">Recent Posts</h2>
            <p className="admin-card-subtitle">
              Manage and monitor your latest content
            </p>
          </div>
          <Link to="/admin/posts" className="btn-outline-sm">
            View All Posts
          </Link>
        </div>

        <div className="admin-table-scroll">
          <table className="admin-table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Category</th>
                <th>Date</th>
                <th>Status</th>
                <th className="text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                [1, 2, 3, 4].map((row) => (
                  <tr key={row}>
                    <td colSpan={5}>
                      <div className="skeleton-line skeleton-w-100" />
                    </td>
                  </tr>
                ))
              ) : recentPosts.length === 0 ? (
                <tr>
                  <td colSpan={5} className="admin-empty-cell">
                    No posts yet.{' '}
                    <Link to="/admin/create" className="table-action-edit">
                      Create your first post
                    </Link>
                  </td>
                </tr>
              ) : (
                recentPosts.map((post) => (
                  <tr key={post.id}>
                    <td className="table-title-cell">
                      <Link
                        to={`/posts/${post.id}`}
                        className="table-post-link"
                      >
                        {post.title}
                      </Link>
                    </td>
                    <td>
                      <span className="category-badge-soft">
                        {post.category || 'General'}
                      </span>
                    </td>
                    <td className="table-date-cell">
                      {formatTableDate(post.createdAt)}
                    </td>
                    <td>
                      <span
                        className={`status-badge ${
                          post.status === 'Draft'
                            ? 'status-draft'
                            : 'status-published'
                        }`}
                      >
                        {post.status || 'Published'}
                      </span>
                    </td>
                    <td className="table-actions-cell">
                      <Link
                        to={`/admin/posts/${post.id}/edit`}
                        className="table-action-edit"
                      >
                        Edit
                      </Link>
                      <button
                        type="button"
                        className="table-action-delete"
                        onClick={() => setTargetDeletePost(post)}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      <ConfirmDeleteModal
        post={targetDeletePost}
        deleting={deleting}
        onCancel={() => setTargetDeletePost(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
