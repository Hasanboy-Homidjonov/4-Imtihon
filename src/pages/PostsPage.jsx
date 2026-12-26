import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { fetchCategories, fetchPosts } from '../api/blogifyApi';
import PostCard from '../components/PostCard';
import searchIcon from '../assets/figma/search.svg';

const DEFAULT_CATEGORIES = ['Technology', 'Productivity', 'Design'];
const PAGE_LIMIT = 6;

export default function PostsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const activeCategory = searchParams.get('category') || 'all';
  const currentPage = Math.max(1, Number(searchParams.get('page')) || 1);
  const initialSearch = searchParams.get('search') || '';

  const [searchInput, setSearchInput] = useState(initialSearch);
  const [debouncedSearch, setDebouncedSearch] = useState(initialSearch);

  const [posts, setPosts] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalCount, setTotalCount] = useState(0);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedSearch(searchInput);
      setSearchParams(
        (prev) => {
          const next = new URLSearchParams(prev);
          if (searchInput.trim()) {
            next.set('search', searchInput.trim());
          } else {
            next.delete('search');
          }
          if ((prev.get('search') || '') !== searchInput.trim()) {
            next.delete('page');
          }
          return next;
        },
        { replace: true }
      );
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchInput, setSearchParams]);

  useEffect(() => {
    const controller = new AbortController();
    fetchCategories(controller.signal)
      .then((list) => {
        if (Array.isArray(list)) {
          setCategories(list);
        }
      })
      .catch(() => {
        // fallback to DEFAULT_CATEGORIES
      });
    return () => controller.abort();
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    const loadPosts = async () => {
      try {
        setLoading(true);
        setError('');
        const data = await fetchPosts(
          {
            search: debouncedSearch,
            category: activeCategory,
            page: currentPage,
            limit: PAGE_LIMIT,
          },
          null,
          controller.signal
        );
        setPosts(Array.isArray(data?.posts) ? data.posts : []);
        setTotalPages(Math.max(1, Number(data?.pages) || 1));
        setTotalCount(Number(data?.total) || 0);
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
  }, [debouncedSearch, activeCategory, currentPage, reloadKey]);

  const tabItems = useMemo(() => {
    const names = new Set(DEFAULT_CATEGORIES);
    categories.forEach((c) => {
      if (c?.name) names.add(c.name);
    });
    return ['all', ...Array.from(names)];
  }, [categories]);

  const handleCategoryChange = (cat) => {
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (cat === 'all') {
        next.delete('category');
      } else {
        next.set('category', cat);
      }
      next.delete('page');
      return next;
    });
  };

  const handlePageChange = (nextPage) => {
    if (nextPage < 1 || nextPage > totalPages) return;
    setSearchParams((prev) => {
      const next = new URLSearchParams(prev);
      if (nextPage === 1) {
        next.delete('page');
      } else {
        next.set('page', String(nextPage));
      }
      return next;
    });
    window.scrollTo({ top: 260, behavior: 'smooth' });
  };

  return (
    <div className="posts-page">
      {/* Explore Hero */}
      <section className="explore-hero">
        <div className="container explore-hero-inner">
          <h1 className="explore-title">Explore Our Posts</h1>
          <p className="explore-subtitle">
            Discover amazing content from talented writers across various topics
          </p>

          <div className="explore-search-wrap">
            <img src={searchIcon} alt="" className="explore-search-icon" />
            <input
              type="search"
              value={searchInput}
              onChange={(e) => setSearchInput(e.target.value)}
              placeholder="Search posts..."
              className="explore-search-input"
              aria-label="Search posts"
            />
            {searchInput && (
              <button
                type="button"
                className="explore-search-clear"
                onClick={() => setSearchInput('')}
                aria-label="Clear search"
              >
                ×
              </button>
            )}
          </div>
        </div>
      </section>

      {/* Tabs + Posts Grid */}
      <section className="explore-content-section">
        <div className="container">
          <div className="category-tablist-wrap">
            <div
              className="category-tablist"
              role="tablist"
              aria-label="Post categories"
            >
              {tabItems.map((cat) => {
                const isActive =
                  activeCategory.toLowerCase() === cat.toLowerCase();
                const label = cat === 'all' ? 'All' : cat;
                return (
                  <button
                    key={cat}
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    className={`category-tab ${
                      isActive ? 'category-tab-active' : ''
                    }`}
                    onClick={() => handleCategoryChange(cat)}
                  >
                    {label}
                  </button>
                );
              })}
            </div>
          </div>

          {loading ? (
            <div className="posts-grid-3">
              {[1, 2, 3, 4, 5, 6].map((item) => (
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
                Retry
              </button>
            </div>
          ) : posts.length === 0 ? (
            <div className="state-box">
              <h3 className="state-empty-title">No posts found</h3>
              <p className="state-muted-text">
                {debouncedSearch || activeCategory !== 'all'
                  ? 'Try adjusting your search query or selecting another category.'
                  : 'There are currently no published posts.'}
              </p>
              {(debouncedSearch || activeCategory !== 'all') && (
                <button
                  type="button"
                  className="btn-outline"
                  onClick={() => {
                    setSearchInput('');
                    setDebouncedSearch('');
                    setSearchParams({});
                  }}
                >
                  Reset Filters
                </button>
              )}
            </div>
          ) : (
            <>
              <div className="posts-grid-3">
                {posts.map((post) => (
                  <PostCard key={post.id} post={post} />
                ))}
              </div>

              {totalPages > 1 && (
                <div className="pagination-bar" aria-label="Pagination">
                  <button
                    type="button"
                    className="pagination-btn"
                    disabled={currentPage <= 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    Previous
                  </button>

                  <div className="pagination-pages">
                    {Array.from({ length: totalPages }, (_, idx) => idx + 1).map(
                      (pageNum) => (
                        <button
                          key={pageNum}
                          type="button"
                          className={`pagination-page ${
                            pageNum === currentPage
                              ? 'pagination-page-active'
                              : ''
                          }`}
                          onClick={() => handlePageChange(pageNum)}
                        >
                          {pageNum}
                        </button>
                      )
                    )}
                  </div>

                  <button
                    type="button"
                    className="pagination-btn"
                    disabled={currentPage >= totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    Next
                  </button>
                </div>
              )}

              <p className="pagination-summary">
                Showing {posts.length} of {totalCount} posts
              </p>
            </>
          )}
        </div>
      </section>
    </div>
  );
}
