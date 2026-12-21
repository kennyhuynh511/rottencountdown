import { useState, useEffect } from 'react';

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

// this is Props or Properties model (similar to Class in OOP)
export const RottenCard = ({ image, name, time, isSaved = false, onToggleSave }) => {
    const [timeLeft, setTimeLeft] = useState('');
    const [isUrgent, setIsUrgent] = useState(false);
    const openDetailPage = () => {
        console.log("Open detail")
    }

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

    return (
        <div className="card h-100" style={{ width: '18rem' }}>
            <img className="card-img-top" src={image} alt={name} />
            <div className="card-body d-flex flex-column">
                <h5 className="card-title ms-1">{name}</h5>
                <p className={`card-title ms-1 ${isUrgent ? 'text-danger' : ''}`}>
                    {timeLeft}
                </p>
                <div className="position-relative d-flex justify-content-center align-items-center mt-auto pt-2">
                    <button
                        type="button"
                        className="btn btn-primary"
                        onClick={openDetailPage}
                    >
                        More
                    </button>
                    <button
                        type="button"
                        className={`btn btn-link p-1 border-0 position-absolute end-0 ${isSaved ? 'text-warning' : 'text-secondary'}`}
                        onClick={onToggleSave}
                        aria-label={isSaved ? `Remove ${name} from favourites` : `Save ${name} to favourites`}
                        aria-pressed={isSaved}
                        title={isSaved ? 'Saved to favourites' : 'Save to favourites'}
                    >
                        <svg
                            xmlns="http://www.w3.org/2000/svg"
                            width="22"
                            height="22"
                            fill={isSaved ? 'currentColor' : 'none'}
                            stroke="currentColor"
                            strokeWidth="1.6"
                            viewBox="0 0 16 16"
                            aria-hidden="true"
                        >
                            <path d="M3 2.5A1.5 1.5 0 0 1 4.5 1h7A1.5 1.5 0 0 1 13 2.5V15l-5-3.2L3 15V2.5Z" />
                        </svg>
                    </button>
                </div>
            </div>
        </div>
    );
}



//export default RottenCard; ==> Remove export text


/* This is dumb but something I can still learn
export const rottenCardNOJSX = () => {
    return React.createElement("div", {id: rottenCardSample"}, React.createElement("h2", null "white wash"));
    }*/




