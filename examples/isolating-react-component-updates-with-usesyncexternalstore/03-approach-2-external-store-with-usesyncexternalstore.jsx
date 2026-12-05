import { createContext, use, useState, useSyncExternalStore } from "react";

// #region store
class Store {
  #items = new Map(); // Item data from API (id, description)
  #doneState = new Map(); // Done status, separate from item data
  #subscribers = new Map(); // Callbacks per item id

  constructor(items) {
    // Index items by id for fast lookup
    for (const item of items) this.#items.set(item.id, item);
  }

  #notify(id) {
    // Call all subscribers for this specific item
    const callbacks = this.#subscribers.get(id) ?? [];
    for (const callback of callbacks) callback();
  }

  getItem(id) {
    const item = this.#items.get(id);
    // Merge item data with done state
    return item
      ? { ...item, done: this.#doneState.get(id) ?? false }
      : undefined;
  }

  toggleItem(id) {
    if (!this.#items.has(id)) return;

    // Update done state and notify only subscribers for this item
    this.#doneState.set(id, !this.#doneState.get(id));
    this.#notify(id);
  }

  subscribe(id, callback) {
    // Add callback to the set of subscribers for this item
    this.#subscribers.set(
      id,
      (this.#subscribers.get(id) ?? new Set()).add(callback),
    );

    // Return unsubscribe function for cleanup
    return () => this.#subscribers.get(id)?.delete(callback);
  }
}

// Provide store to the component tree via context
const Context = createContext();

function ShoppingList({ allItems }) {
  // Create the store once, not on every render
  const [store] = useState(() => new Store(allItems));

  return (
    <Context value={store}>
      <ul>
        {/* Only pass id - each item fetches its own data from the store */}
        {allItems.map((item) => (
          <ShoppingItem key={item.id} id={item.id} />
        ))}
      </ul>
    </Context>
  );
}

function ShoppingItem({ id }) {
  const store = use(Context);

  // Subscribe to updates for this specific item only
  const item = useSyncExternalStore(
    (callback) => store.subscribe(id, callback), // Subscribe function
    () => store.getItem(id), // Get current snapshot
  );

  return (
    <li>
      <button
        onClick={() => store.toggleItem(id)}
        aria-pressed={item.done}
        aria-label={`Set ${item.description} done`}>
        <span style={{ textDecoration: item.done ? "line-through" : "none" }}>
          {item.description}
        </span>
      </button>
    </li>
  );
}
// #endregion

export { ShoppingList };
