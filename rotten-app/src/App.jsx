import { useState, useEffect } from 'react';

// import RottenCard from "./components/RottenCard"; if not using export default
import { RottenCard } from "./components/RottenCard";
import './App.css'

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;

const MOCKMODEL = [
  { id: 1, name: "Milk", image: "https://placehold.co/100x100", time: Date.now() + 2 * 60 * 60 * 1000, isSaved: false },
  { id: 2, name: "Eggs", image: "https://placehold.co/100x100", time: Date.now() + 5 * 60 * 60 * 1000, isSaved: false },
  { id: 3, name: "Bread", image: "https://placehold.co/100x100", time: Date.now() + 30 * 60 * 60 * 1000, isSaved: false },
  { id: 4, name: "Apples", image: "https://placehold.co/100x100", time: Date.now() + 48 * 60 * 60 * 1000, isSaved: false },
];

function App() {
  const [items, setItems] = useState(MOCKMODEL);
  const [activeFilter, setActiveFilter] = useState('home');
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const id = setInterval(() => setNow(Date.now()), 1000);
    return () => clearInterval(id);
  }, []);

  const handleToggleSave = (id) => {
    setItems((prevItems) =>
      prevItems.map((item) =>
        item.id === id ? { ...item, isSaved: !item.isSaved } : item
      )
    );
  };

  const displayedItems =
    activeFilter === 'favourite'
      ? items.filter((item) => item.isSaved)
      : activeFilter === 'urgent'
        ? items
            .filter((item) => item.time - now < TWENTY_FOUR_HOURS_MS)
            .sort((a, b) => a.time - b.time)
        : items;

  return (
    <div className="container-sm ">
      <h1 className="text-center fw-bold text-dark-emphasis">Rotten Countdown</h1>
      <nav className="navbar navbar-expand-lg bg-body-tertiary my-4 mx-auto px-3 py-1 rounded-pill shadow-sm" style={{ width: 'fit-content', maxWidth: '100%' }}>
        <div className="container-fluid align-middle ">

          <button
            className="navbar-toggler"
            type="button"
            data-bs-toggle="collapse"
            data-bs-target="#navbarSupportedContent"
            aria-controls="navbarSupportedContent"
            aria-expanded="false"
            aria-label="Toggle navigation"
          >
            <span className="navbar-toggler-icon"></span>
          </button>
          <div className="collapse navbar-collapse" id="navbarSupportedContent">
            <ul className="navbar-nav me-auto mb-2 mb-lg-0 gap-2">
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link btn btn-link ${activeFilter === 'home' ? 'active fw-semibold text-primary' : ''}`}
                  aria-current={activeFilter === 'home' ? 'page' : undefined}
                  onClick={() => setActiveFilter('home')}
                >
                  Home
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link btn btn-link ${activeFilter === 'favourite' ? 'active fw-semibold text-primary' : ''}`}
                  aria-current={activeFilter === 'favourite' ? 'page' : undefined}
                  onClick={() => setActiveFilter('favourite')}
                >
                  Favourite
                </button>
              </li>
              <li className="nav-item">
                <button
                  type="button"
                  className={`nav-link btn btn-link ${activeFilter === 'urgent' ? 'active fw-semibold text-primary' : ''}`}
                  aria-current={activeFilter === 'urgent' ? 'page' : undefined}
                  onClick={() => setActiveFilter('urgent')}
                >
                  Urgent
                </button>
              </li>
            </ul>
          </div>
        </div>
        <form className="container-fluid justify-content-start gap-3">
          <button className="btn btn-primary btn-sm rounded-pill px-3" type="button">Add +</button>
        </form>

      </nav>

      {displayedItems.length === 0 ? (
        <p className="text-center text-muted my-5">
          {activeFilter === 'favourite'
            ? 'No favourite items yet. Click the save icon on a card to add one.'
            : 'No urgent items under 24 hours.'}
        </p>
      ) : (
        <div className="dashboard row row-cols-1 row-cols-md-3 g-4">
          {displayedItems.map((item) => (
            <div className="col" key={item.id}>
              <RottenCard
                image={item.image}
                name={item.name}
                time={item.time}
                isSaved={item.isSaved}
                onToggleSave={() => handleToggleSave(item.id)}
              />
            </div>
          ))}
        </div>
      )}


    </div>
  );
}

export default App;


