import { useEffect, useRef, useState } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import {
  createPost,
  fetchPostById,
  updatePost,
} from '../api/blogifyApi';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import chevronDown from '../assets/figma/chevron-down.svg';
import uploadV1 from '../assets/figma/upload-v1.svg';
import uploadV2 from '../assets/figma/upload-v2.svg';
import uploadV3 from '../assets/figma/upload-v3.svg';
import {
  buildExcerpt,
  compressImageFileToDataUrl,
} from '../utils/formatters';

const CATEGORIES = ['Technology', 'Productivity', 'Design'];

export default function AdminPostFormPage() {
  const { id } = useParams();
  return <PostEditorInner key={id || 'create-new'} id={id} />;
}

function PostEditorInner({ id }) {
  const isEditMode = Boolean(id);

  const { token } = useAuth();
  const { showToast } = useToast();
  const navigate = useNavigate();
  const fileInputRef = useRef(null);

  const [title, setTitle] = useState('');
  const [excerpt, setExcerpt] = useState('');
  const [content, setContent] = useState('');
  const [category, setCategory] = useState('');
  const [status, setStatus] = useState('Published');
  const [image, setImage] = useState('');
  const [dragActive, setDragActive] = useState(false);

  const [loadingPost, setLoadingPost] = useState(isEditMode);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isEditMode) return undefined;

    const controller = new AbortController();
    const loadExisting = async () => {
      try {
        setLoadingPost(true);
        setError('');
        const data = await fetchPostById(id, token, controller.signal);
        const post = data?.post || data;
        setTitle(post?.title || '');
        setExcerpt(post?.excerpt || '');
        setContent(post?.content || '');
        setCategory(post?.category || 'Technology');
        setStatus(post?.status || 'Published');
        setImage(post?.image || '');
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError(err.message || 'Failed to load post for editing');
        }
      } finally {
        setLoadingPost(false);
      }
    };

    loadExisting();
    return () => controller.abort();
  }, [id, isEditMode, token]);

  const handleFileSelect = async (file) => {
    if (!file) return;
    try {
      const dataUrl = await compressImageFileToDataUrl(file);
      setImage(dataUrl);
      showToast('Image ready for upload', 'info');
    } catch (err) {
      showToast(err.message || 'Invalid image file', 'error');
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setDragActive(false);
    const file = e.dataTransfer?.files?.[0];
    if (file) {
      handleFileSelect(file);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a post title.');
      return;
    }
    if (!category) {
      setError('Please select a category.');
      return;
    }
    if (!content.trim()) {
      setError('Please write post content.');
      return;
    }

    const payload = {
      title: title.trim(),
      excerpt: buildExcerpt(excerpt, content),
      content: content.trim(),
      category,
      status: status || 'Published',
      image:
        image.trim() ||
        `https://picsum.photos/seed/blogify-${Date.now()}/1200/700`,
    };

    try {
      setSubmitting(true);
      setError('');
      if (isEditMode) {
        await updatePost(id, payload, token);
        showToast('Post updated successfully!', 'success');
      } else {
        await createPost(payload, token);
        showToast('New post created successfully!', 'success');
      }
      navigate('/admin/posts');
    } catch (err) {
      setError(err.message || 'Failed to save post');
      showToast(err.message || 'Failed to save post', 'error');
    } finally {
      setSubmitting(false);
    }
  };

  if (loadingPost) {
    return (
      <div className="admin-form-container">
        <div className="skeleton-line skeleton-w-45 skeleton-h-xl" />
        <div className="skeleton-line skeleton-w-60" />
        <div className="skeleton-detail-hero" />
      </div>
    );
  }

  return (
    <div className="admin-form-container">
      <div className="admin-form-header">
        <h1 className="admin-page-title">
          {isEditMode ? 'Edit Post' : 'Create New Post'}
        </h1>
        <p className="admin-page-subtitle">
          {isEditMode
            ? 'Update the details of your blog post'
            : 'Fill in the details to create a new blog post'}
        </p>
      </div>

      {error && (
        <div className="form-error-banner" role="alert">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="post-editor-grid" noValidate>
        {/* Left Main Card */}
        <div className="post-editor-main-card">
          <div className="form-field">
            <label htmlFor="post-title" className="form-label">
              Post Title
            </label>
            <input
              id="post-title"
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Enter post title..."
              className="form-input"
              disabled={submitting}
              required
            />
          </div>

          <div className="form-field">
            <label htmlFor="post-excerpt" className="form-label">
              Excerpt <span className="form-label-muted">(optional)</span>
            </label>
            <input
              id="post-excerpt"
              type="text"
              value={excerpt}
              onChange={(e) => setExcerpt(e.target.value)}
              placeholder="Short summary shown on post cards..."
              className="form-input"
              disabled={submitting}
            />
          </div>

          <div className="form-field">
            <label htmlFor="post-content" className="form-label">
              Content
            </label>
            <textarea
              id="post-content"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              placeholder="Write your post content here... (Use ## Heading for sections)"
              className="form-textarea"
              disabled={submitting}
              required
            />
          </div>
        </div>

        {/* Right Settings Column */}
        <div className="post-editor-side-col">
          {/* Post Settings Card */}
          <div className="post-settings-card">
            <h3 className="post-side-heading">Post Settings</h3>

            <div className="form-field">
              <label htmlFor="post-category" className="form-label">
                Category
              </label>
              <div className="custom-select-wrap">
                <select
                  id="post-category"
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="custom-select"
                  disabled={submitting}
                  required
                >
                  <option value="">Select category</option>
                  {CATEGORIES.map((cat) => (
                    <option key={cat} value={cat}>
                      {cat}
                    </option>
                  ))}
                </select>
                <img
                  src={chevronDown}
                  alt=""
                  className="custom-select-chevron"
                />
              </div>
            </div>

            <div className="form-field">
              <label htmlFor="post-status" className="form-label">
                Status
              </label>
              <div className="custom-select-wrap">
                <select
                  id="post-status"
                  value={status}
                  onChange={(e) => setStatus(e.target.value)}
                  className="custom-select"
                  disabled={submitting}
                >
                  <option value="Published">Published</option>
                  <option value="Draft">Draft</option>
                </select>
                <img
                  src={chevronDown}
                  alt=""
                  className="custom-select-chevron"
                />
              </div>
            </div>
          </div>

          {/* Featured Image Card */}
          <div className="post-settings-card">
            <h3 className="post-side-heading">Featured Image</h3>

            <input
              ref={fileInputRef}
              type="file"
              accept="image/png,image/jpeg,image/webp"
              className="sr-only"
              onChange={(e) => handleFileSelect(e.target.files?.[0])}
            />

            {image ? (
              <div className="featured-preview-box">
                <img
                  src={image}
                  alt="Featured preview"
                  className="featured-preview-img"
                />
                <div className="featured-preview-actions">
                  <button
                    type="button"
                    className="btn-outline-xs"
                    onClick={() => fileInputRef.current?.click()}
                  >
                    Change
                  </button>
                  <button
                    type="button"
                    className="btn-danger-xs"
                    onClick={() => setImage('')}
                  >
                    Remove
                  </button>
                </div>
              </div>
            ) : (
              <div
                role="button"
                tabIndex={0}
                className={`upload-dropzone ${
                  dragActive ? 'upload-dropzone-active' : ''
                }`}
                onClick={() => fileInputRef.current?.click()}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' || e.key === ' ') {
                    e.preventDefault();
                    fileInputRef.current?.click();
                  }
                }}
                onDragOver={(e) => {
                  e.preventDefault();
                  setDragActive(true);
                }}
                onDragLeave={() => setDragActive(false)}
                onDrop={handleDrop}
              >
                <div className="upload-figma-icon" aria-hidden="true">
                  <span className="upload-part-arrow">
                    <img src={uploadV2} alt="" />
                  </span>
                  <span className="upload-part-stem">
                    <img src={uploadV3} alt="" />
                  </span>
                  <span className="upload-part-tray">
                    <img src={uploadV1} alt="" />
                  </span>
                </div>
                <p className="upload-dropzone-text">
                  Click to upload or drag and
                  <br />
                  drop
                </p>
                <span className="upload-dropzone-hint">PNG, JPG or WEBP</span>
              </div>
            )}

            <div className="form-field">
              <input
                type="url"
                value={image.startsWith('data:') ? '' : image}
                onChange={(e) => setImage(e.target.value)}
                placeholder="Or paste image URL (https://...)"
                className="form-input form-input-sm"
                disabled={submitting}
              />
            </div>
          </div>

          {/* Submit / Cancel Row */}
          <div className="post-editor-actions">
            <button
              type="submit"
              className="btn-publish"
              disabled={submitting}
            >
              {submitting
                ? 'Saving...'
                : isEditMode
                  ? 'Update Post'
                  : status === 'Draft'
                    ? 'Save Draft'
                    : 'Publish Post'}
            </button>
            <button
              type="button"
              className="btn-cancel"
              disabled={submitting}
              onClick={() => navigate('/admin')}
            >
              Cancel
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
