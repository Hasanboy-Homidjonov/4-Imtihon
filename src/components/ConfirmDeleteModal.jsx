export default function ConfirmDeleteModal({
  post,
  deleting,
  onConfirm,
  onCancel,
}) {
  if (!post) return null;

  return (
    <div
      className="modal-overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby="delete-modal-title"
      onClick={() => !deleting && onCancel()}
    >
      <div className="modal-card" onClick={(e) => e.stopPropagation()}>
        <h3 id="delete-modal-title" className="modal-title">
          Delete Post
        </h3>
        <p className="modal-desc">
          Are you sure you want to permanently delete{' '}
          <strong>&ldquo;{post.title}&rdquo;</strong>? This action cannot be
          undone.
        </p>
        <div className="modal-actions">
          <button
            type="button"
            className="btn-outline"
            disabled={deleting}
            onClick={onCancel}
          >
            Cancel
          </button>
          <button
            type="button"
            className="btn-danger"
            disabled={deleting}
            onClick={onConfirm}
          >
            {deleting ? 'Deleting...' : 'Delete'}
          </button>
        </div>
      </div>
    </div>
  );
}
