import { useState, useEffect } from 'react';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

// this is Props or Properties model (similar to Class in OOP)
export const RottenCard = ({ image, name, time, location, isSaved = false, onToggleSave, onEdit, onRemove }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [isUrgent, setIsUrgent] = useState(false);

    useEffect(() => {
        const tick = () => {
            // Need updated
            const diff = (time ?? 0) - Date.now();
            setIsUrgent(diff < TWENTY_FOUR_HOURS_MS);
            if (diff <= 0) { setTimeLeft('Expired'); return; }
            // Check out how they convert to HH:MM:SS
            const h = Math.floor(diff / 3600000).toString().padStart(2,'0');
            const m = Math.floor((diff % 3600000) / 60000).toString().padStart(2, '0');
            const s = Math.floor((diff % 60000) / 1000).toString().padStart(2, '0');
            setTimeLeft(`${h}:${m}:${s}`);
        };
        // Ensure function run every seconds and display the correct item
        tick();
        const id = setInterval(tick, 1000);
        return () => clearInterval(id);
    }, [time]);

    const isImageSource = typeof image === 'string' && /^(https?:\/\/|data:image\/|\/)/i.test(image);

    return (
        <div className="card h-100 overflow-hidden" style={{ width: '18rem' }}>
            {isImageSource ? (
                <img
                    className="card-img-top w-100 d-block"
                    src={image}
                    alt={name}
                    style={{ height: '192px', width: '100%', objectFit: 'cover', objectPosition: 'center' }}
                />
            ) : (
                <div
                    className="card-img-top bg-body-tertiary d-flex align-items-center justify-content-center"
                    style={{ height: '192px', fontSize: '5rem', lineHeight: 1 }}
                    role="img"
                    aria-label={name}
                >
                    {image || '🍽️'}
                </div>
            )}
            <div className="card-body d-flex flex-column">
                <h5 className="card-title ms-1">{name}</h5>
                {location && (
                    <p className="text-muted small ms-1 mb-1">Location: {location}</p>
                )}
                <p className={`card-title ms-1 ${isUrgent ? 'text-danger' : ''}`}>
                    {timeLeft}
                </p>
                <div className="position-relative d-flex justify-content-center align-items-center mt-auto pt-2">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={onEdit}
                    >
                        Edit
                    </button>
                    <div className="position-absolute end-0 d-flex align-items-center gap-1">
                        <button
                            type="button"
                            className={`btn btn-link p-1 border-0 ${isSaved ? 'text-warning' : 'text-secondary'}`}
                            onClick={onToggleSave}
                            aria-label={isSaved ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
                            aria-pressed={isSaved}
                            title={isSaved ? 'Saved to favourites' : 'Save to favourites'}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                fill={isSaved ? 'currentColor' : 'none'}
                                stroke="currentColor"
                                strokeWidth="1.6"
                                viewBox="0 0 16 16"
                                aria-hidden="true"
                            >
                                <path d="M3 2.5A1.5 1.5 0 0 1 4.5 1h7A1.5 1.5 0 0 1 13 2.5V15l-5-3.2L3 15V2.5Z" />
                            </svg>
                        </button>
                        <button
                            type="button"
                            className="btn btn-link p-1 border-0 text-danger"
                            onClick={onRemove}
                            aria-label={`Delete ${name}`}
                            title={`Delete ${name}`}
                        >
                            <svg
                                xmlns="http://www.w3.org/2000/svg"
                                width="20"
                                height="20"
                                fill="none"
                                stroke="currentColor"
                                strokeWidth="1.6"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                viewBox="0 0 16 16"
                                aria-hidden="true"
                            >
                                <path d="M2.5 4h11M5.5 4V2.5a1 1 0 0 1 1-1h3a1 1 0 0 1 1 1V4M6.5 6.5v5M9.5 6.5v5M3.5 4l.7 9.1a1 1 0 0 0 1 .9h5.6a1 1 0 0 0 1-.9L12.5 4" />
                            </svg>
                        </button>
                    </div>
                </div>
            </div>
        </div>
    );
}




