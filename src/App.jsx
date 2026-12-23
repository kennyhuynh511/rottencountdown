import { useState, useEffect } from 'react';

// import RottenCard from "./components/RottenCard"; if not using export default
import { RottenCard } from "./components/RottenCard";
import { AddItemModal } from "./components/AddItemModal";
import { ConfirmDeleteModal } from "./components/ConfirmDeleteModal";
import './App.css'

const TWENTY_FOUR_HOURS_MS = 24 * 60 * 60 * 1000;
const STORAGE_KEY = 'rotten_app_items';

function loadItemsFromStorage() {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (raw === null) {
      localStorage.setItem(STORAGE_KEY, JSON.stringify([]));
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

function saveItemsToStorage(items) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore quota or storage availability errors.
  }
}

function App() {
  const [items, setItems] = useState(loadItemsFromStorage);
  const [activeFilter, setActiveFilter] = useState('home');
  const [modalState, setModalState] = useState(null);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    saveItemsToStorage(items);
  }, [items]);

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

  const handleConfirmDelete = () => {
    if (modalState?.type !== 'delete') return;
    const targetId = modalState.item.id;
    setItems((prevItems) => prevItems.filter((item) => item.id !== targetId));
    setModalState(null);
  };

  const handleSaveModalItem = ({ name, image, time, location }) => {
    if (modalState?.type === 'edit') {
      const targetId = modalState.item.id;
      setItems((prevItems) =>
        prevItems.map((item) =>
          item.id === targetId
            ? { ...item, name, image, time, location }
            : item
        )
      );
      setModalState(null);
      return;
    }

    setItems((prevItems) => [
      ...prevItems,
      {
        id: Date.now(),
        name,
        image,
        time,
        location,
        isSaved: false,
      },
    ]);
    setActiveFilter('home');
    setModalState(null);
  };

  const displayedItems =
    activeFilter === 'favourite'
      ? items.filter((item) => item.isSaved)
      : activeFilter === 'urgent'
        ? items
          .filter((item) => item.time - now < TWENTY_FOUR_HOURS_MS)
          .sort((a, b) => a.time - b.time)
        : items;

  const emptyMessage =
    items.length === 0
      ? 'No items in the fridge yet. Click the add icon to add one'
      : activeFilter === 'favourite'
        ? 'No favourite items yet. Click the save icon on a card to add one.'
        : 'No urgent items under 24 hours.';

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
              <li>
                <form className="nav-item container-fluid justify-content-start gap-3">
                  <button
                    className="btn btn-primary btn-sm rounded-pill px-3"
                    type="button"
                    onClick={() => setModalState({ type: 'add' })}
                  >
                    Add +
                  </button>
                </form>
              </li>
            </ul>
          </div>
        </div>


      </nav>

      {displayedItems.length === 0 ? (
        <p className="text-center text-muted my-5">{emptyMessage}</p>
      ) : (
        <div className="dashboard row row-cols-1 row-cols-md-3 g-4">
          {displayedItems.map((item) => (
            <div className="col" key={item.id}>
              <RottenCard
                image={item.image}
                name={item.name}
                time={item.time}
                location={item.location}
                isSaved={item.isSaved}
                onToggleSave={() => handleToggleSave(item.id)}
                onEdit={() => setModalState({ type: 'edit', item })}
                onRemove={() => setModalState({ type: 'delete', item })}
              />
            </div>
          ))}
        </div>
      )}

      {(modalState?.type === 'add' || modalState?.type === 'edit') && (
        <AddItemModal
          key={modalState.type === 'edit' ? `edit-${modalState.item.id}` : 'add'}
          isOpen
          initialItem={modalState.type === 'edit' ? modalState.item : null}
          onClose={() => setModalState(null)}
          onSave={handleSaveModalItem}
        />
      )}

      {modalState?.type === 'delete' && (
        <ConfirmDeleteModal
          isOpen
          item={modalState.item}
          onCancel={() => setModalState(null)}
          onConfirm={handleConfirmDelete}
        />
      )}


    </div>
  );
}

export default App;


