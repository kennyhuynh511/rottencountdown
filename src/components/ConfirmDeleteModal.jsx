import { useEffect } from 'react';

/**
 * Confirmation modal shown before deleting a fridge item card.
 */
export const ConfirmDeleteModal = ({ isOpen, item, onCancel, onConfirm }) => {
  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onCancel();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onCancel]);

  if (!isOpen || !item) return null;

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="confirmDeleteModalTitle"
        onClick={onCancel}
      >
        <div
          className="modal-dialog modal-dialog-centered"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="text-muted mb-0" id="confirmDeleteModalTitle">
                {item.image && !/^(https?:\/\/|data:image\/|\/)/i.test(item.image)
                  ? `${item.image} `
                  : ''}
                <strong>{item.name}</strong>
              </h5>
              <button
                type="button"
                className="btn-close ms-auto"
                aria-label="Close"
                onClick={onCancel}
              />
            </div>

            <div className="modal-body text-center py-4">
              <p className="fs-5 mb-2">Do you confirm to delete it?</p>
             
            </div>

            <div className="modal-footer justify-content-center gap-3">
              <button
                type="button"
                className="btn btn-danger px-4"
                onClick={onConfirm}
              >
                Delete
              </button>
              <button
                type="button"
                className="btn bg-white text-dark border px-4"
                onClick={onCancel}
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
};
