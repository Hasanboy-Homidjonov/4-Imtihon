import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { deletePost, fetchPosts } from '../api/blogifyApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import ConfirmDeleteModal from '../components/ConfirmDeleteModal';
import searchIcon from '../assets/figma/search.svg';
import { formatTableDate } from '../utils/formatters';

export default function AdminPostsPage() {
  const { token } = useAuth();
  const { showToast } = useToast();

  const [posts, setPosts] = useState([]);
  const [search, setSearch] = useState('');
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [category, setCategory] = useState('all');
  const [status, setStatus] = useState('');
  const [page, setPage] = useState(1);
  const [pages, setPages] = useState(1);
  const [total, setTotal] = useState(0);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [targetDeletePost, setTargetDeletePost] = useState(null);
  const [deleting, setDeleting] = useState(false);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1);
    }, 300);
    return () => window.clearTimeout(timer);
  }, [search]);

  useEffect(() => {
    const controller = new AbortController();
    const loadPosts = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchPosts(
          {
            search: debouncedSearch,
            category,
            status,
            page,
            limit: 10,
          },
          token,
          controller.signal
        );
        setPosts(Array.isArray(data?.posts) ? data.posts : []);
        setPages(Math.max(1, Number(data?.pages) || 1));
        setTotal(Number(data?.total) || 0);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load posts');
        }
      } finally {
        setLoading(false);
      }
    };

    loadPosts();
    return () => controller.abort();
  }, [debouncedSearch, category, status, page, token, reloadKey]);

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

  return (
    <div className="admin-dashboard-wrap">
      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Posts</h1>
          <p className="admin-page-subtitle">
            Search, filter, edit, and manage all blog posts ({total})
          </p>
        </div>
        <Link to="/admin/create" className="btn-primary">
          + Create Post
        </Link>
      </div>

      {/* Filters Card */}
      <div className="admin-filters-bar">
        <div className="admin-search-box">
          <img src={searchIcon} alt="" className="admin-search-icon" />
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search posts by title..."
            className="form-input admin-search-input"
          />
        </div>

        <select
          value={category}
          onChange={(e) => {
            setCategory(e.target.value);
            setPage(1);
          }}
          className="form-select admin-filter-select"
          aria-label="Filter by category"
        >
          <option value="all">All Categories</option>
          <option value="Technology">Technology</option>
          <option value="Productivity">Productivity</option>
          <option value="Design">Design</option>
        </select>

        <select
          value={status}
          onChange={(e) => {
            setStatus(e.target.value);
            setPage(1);
          }}
          className="form-select admin-filter-select"
          aria-label="Filter by status"
        >
          <option value="">All Statuses</option>
          <option value="Published">Published</option>
          <option value="Draft">Draft</option>
        </select>
      </div>

      {error ? (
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
      ) : (
        <div className="admin-table-card">
          <div className="admin-table-scroll">
            <table className="admin-table">
              <thead>
                <tr>
                  <th>Title</th>
                  <th>Category</th>
                  <th>Views</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th className="text-right">Actions</th>
                </tr>
              </thead>
              <tbody>
                {loading ? (
                  [1, 2, 3, 4, 5].map((row) => (
                    <tr key={row}>
                      <td colSpan={6}>
                        <div className="skeleton-line skeleton-w-100" />
                      </td>
                    </tr>
                  ))
                ) : posts.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="admin-empty-cell">
                      No matching posts found.
                    </td>
                  </tr>
                ) : (
                  posts.map((post) => (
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
                      <td className="table-date-cell">{post.views ?? 0}</td>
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

          {pages > 1 && (
            <div className="pagination-bar admin-pagination">
              <button
                type="button"
                className="pagination-btn"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
              >
                Previous
              </button>
              <div className="pagination-pages">
                {Array.from({ length: pages }, (_, idx) => idx + 1).map(
                  (num) => (
                    <button
                      key={num}
                      type="button"
                      className={`pagination-page ${
                        num === page ? 'pagination-page-active' : ''
                      }`}
                      onClick={() => setPage(num)}
                    >
                      {num}
                    </button>
                  )
                )}
              </div>
              <button
                type="button"
                className="pagination-btn"
                disabled={page >= pages}
                onClick={() => setPage((p) => Math.min(pages, p + 1))}
              >
                Next
              </button>
            </div>
          )}
        </div>
      )}

      <ConfirmDeleteModal
        post={targetDeletePost}
        deleting={deleting}
        onCancel={() => setTargetDeletePost(null)}
        onConfirm={handleConfirmDelete}
      />
    </div>
  );
}
