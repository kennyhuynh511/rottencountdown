import { useState, useEffect, useRef } from 'react';

const DEFAULT_PLACEHOLDER_IMAGE = 'https://placehold.co/300x200';
const MAX_NAME_LENGTH = 50;
const MAX_LOCATION_LENGTH = 50;
const MAX_FILE_SIZE_BYTES = 5 * 1024 * 1024; // 5MB
const MAX_IMAGE_DIMENSION = 1920; // 1920x1920px

/**
 * Parses "DD/MM/YYYY" (ignoring any trailing HH:MM:SS) at 00:00:00 local time.
 */
function parseExpiryDate(input) {
  const trimmed = input.trim();
  const match = trimmed.match(
    /^(\d{2})\/(\d{2})\/(\d{4})(?:\s+\d{2}:\d{2}(?::\d{2})?)?$/
  );
  if (!match) return null;

  const day = Number(match[1]);
  const month = Number(match[2]);
  const year = Number(match[3]);

  if (month < 1 || month > 12 || day < 1 || day > 31) {
    return null;
  }

  const parsed = new Date(year, month - 1, day, 0, 0, 0, 0);
  if (
    parsed.getFullYear() !== year ||
    parsed.getMonth() !== month - 1 ||
    parsed.getDate() !== day
  ) {
    return null;
  }

  return parsed.getTime();
}

/**
 * Formats a timestamp (ms) into "DD/MM/YYYY" in local time.
 */
function formatExpiryDate(timestamp) {
  if (!timestamp) return '';
  const date = new Date(timestamp);
  if (Number.isNaN(date.getTime())) return '';
  const day = String(date.getDate()).padStart(2, '0');
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const year = date.getFullYear();
  return `${day}/${month}/${year}`;
}

/**
 * Modal form for creating or editing a fridge item card.
 */
export const AddItemModal = ({ isOpen, initialItem = null, onClose, onSave }) => {
  const isEditMode = Boolean(initialItem);
  const initialDateText = formatExpiryDate(initialItem?.time);

  const [localImageData, setLocalImageData] = useState(initialItem?.image ?? '');
  const [localFileName, setLocalFileName] = useState('');
  const [name, setName] = useState(initialItem?.name ?? '');
  const [expiryDateTime, setExpiryDateTime] = useState(initialDateText);
  const [location, setLocation] = useState(initialItem?.location ?? '');
  const [error, setError] = useState('');
  const fileInputRef = useRef(null);

  const handleClose = () => {
    onClose();
  };

  useEffect(() => {
    if (!isOpen) return;

    const handleKeyDown = (event) => {
      if (event.key === 'Escape') {
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const clearSelectedFile = () => {
    setLocalImageData('');
    setLocalFileName('');
    if (fileInputRef.current) {
      fileInputRef.current.value = '';
    }
  };

  const handleLocalFileChange = (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      clearSelectedFile();
      return;
    }

    if (!file.type.startsWith('image/')) {
      clearSelectedFile();
      setError('Please select a valid image file from your folder.');
      return;
    }

    if (file.size > MAX_FILE_SIZE_BYTES) {
      clearSelectedFile();
      setError(
        `Image file size must be 5MB or smaller (selected file is ${(file.size / (1024 * 1024)).toFixed(2)}MB).`
      );
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result !== 'string') return;
      const dataUrl = reader.result;

      const img = new Image();
      img.onload = () => {
        if (img.naturalWidth > MAX_IMAGE_DIMENSION || img.naturalHeight > MAX_IMAGE_DIMENSION) {
          clearSelectedFile();
          setError(
            `Image dimensions must be ${MAX_IMAGE_DIMENSION}x${MAX_IMAGE_DIMENSION}px or smaller (selected image is ${img.naturalWidth}x${img.naturalHeight}px).`
          );
          return;
        }
        setError('');
        setLocalFileName(file.name);
        setLocalImageData(dataUrl);
      };
      img.onerror = () => {
        clearSelectedFile();
        setError('Unable to read the selected image file.');
      };
      img.src = dataUrl;
    };
    reader.readAsDataURL(file);
  };

  const handleSubmit = (event) => {
    event.preventDefault();

    const trimmedName = name.trim();
    if (!trimmedName) {
      setError('Please enter an item name.');
      return;
    }
    if (trimmedName.length > MAX_NAME_LENGTH) {
      setError(`Item name must be ${MAX_NAME_LENGTH} characters or fewer.`);
      return;
    }

    const trimmedLocation = location.trim();
    if (trimmedLocation.length > MAX_LOCATION_LENGTH) {
      setError(`Fridge location must be ${MAX_LOCATION_LENGTH} characters or fewer.`);
      return;
    }

    const trimmedInputDate = expiryDateTime.trim();
    if (!trimmedInputDate) {
      setError('Please enter an expiry date.');
      return;
    }

    const parsedTime =
      isEditMode && trimmedInputDate === initialDateText
        ? initialItem.time
        : parseExpiryDate(trimmedInputDate);

    if (parsedTime === null) {
      setError('Please enter a valid date in format DD/MM/YYYY.');
      return;
    }

    onSave({
      name: trimmedName,
      image: localImageData || DEFAULT_PLACEHOLDER_IMAGE,
      time: parsedTime,
      location: trimmedLocation,
    });
  };

  return (
    <>
      <div
        className="modal fade show d-block"
        tabIndex="-1"
        role="dialog"
        aria-modal="true"
        aria-labelledby="addItemModalTitle"
        onClick={handleClose}
      >
        <div
          className="modal-dialog modal-dialog-centered"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="modal-content">
            <div className="modal-header">
              <h5 className="modal-title" id="addItemModalTitle">
                {isEditMode ? 'Edit Item' : 'Add New Item'}
              </h5>
              <button
                type="button"
                className="btn-close ms-auto"
                aria-label="Close"
                onClick={handleClose}
              />
            </div>

            <form onSubmit={handleSubmit}>
              <div className="modal-body text-start">
                {error && (
                  <div className="alert alert-danger py-2 small" role="alert">
                    {error}
                  </div>
                )}

                <div className="mb-3">
                  <label htmlFor="itemPhotoInput" className="form-label fw-semibold">
                    Item Photo
                  </label>
                  <input
                    ref={fileInputRef}
                    id="itemPhotoInput"
                    type="file"
                    accept="image/*"
                    className="form-control"
                    onChange={handleLocalFileChange}
                  />
                  <div className="form-text">
                    Max file size: 5MB. Max dimensions: 1920x1920px.
                  </div>
                  {localFileName && (
                    <div className="form-text">Selected: {localFileName}</div>
                  )}

                  {localImageData && (
                    <div className="mt-2 text-center">
                      <img
                        src={localImageData}
                        alt="Selected preview"
                        className="img-thumbnail"
                        style={{ width: '192px', height: '192px', objectFit: 'cover' }}
                      />
                    </div>
                  )}
                </div>

                <div className="mb-3">
                  <div className="d-flex justify-content-between align-items-center">
                    <label htmlFor="itemNameInput" className="form-label fw-semibold mb-1">
                      Item Name
                    </label>
                    <small className="text-muted">
                      {name.length}/{MAX_NAME_LENGTH}
                    </small>
                  </div>
                  <input
                    id="itemNameInput"
                    type="text"
                    className="form-control"
                    maxLength={MAX_NAME_LENGTH}
                    placeholder="e.g. Organic Whole Milk"
                    value={name}
                    onChange={(event) => setName(event.target.value)}
                    required
                  />
                  <div className="form-text">Maximum {MAX_NAME_LENGTH} characters.</div>
                </div>

                <div className="mb-3">
                  <label htmlFor="itemExpiryInput" className="form-label fw-semibold">
                    Expiry Date
                  </label>
                  <input
                    id="itemExpiryInput"
                    type="text"
                    className="form-control"
                    placeholder="DD/MM/YYYY"
                    value={expiryDateTime}
                    onChange={(event) => setExpiryDateTime(event.target.value)}
                    required
                  />
                  <div className="form-text">
                    Enter the date following the format DD/MM/YYYY
                  </div>
                </div>

                <div className="mb-2">
                  <div className="d-flex justify-content-between align-items-center">
                    <label htmlFor="itemLocationInput" className="form-label fw-semibold mb-1">
                      Fridge Location
                    </label>
                    <small className="text-muted">
                      {location.length}/{MAX_LOCATION_LENGTH}
                    </small>
                  </div>
                  <input
                    id="itemLocationInput"
                    type="text"
                    className="form-control"
                    maxLength={MAX_LOCATION_LENGTH}
                    placeholder="e.g. Top shelf, Door rack, Crisper drawer"
                    value={location}
                    onChange={(event) => setLocation(event.target.value)}
                  />
                  <div className="form-text">Maximum {MAX_LOCATION_LENGTH} characters.</div>
                </div>
              </div>

              <div className="modal-footer justify-content-center gap-3">
                <button type="submit" className="btn btn-primary px-4">
                  Save
                </button>
                <button
                  type="button"
                  className="btn bg-white text-dark border px-4"
                  onClick={handleClose}
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      </div>
      <div className="modal-backdrop fade show" />
    </>
  );
};
