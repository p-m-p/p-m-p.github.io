class Store {
  #items = new Map(); // Item data from API (id, description)
  #doneState = new Map(); // Done status, separate from item data
  #subscribers = new Map(); // Callbacks per item id

  constructor(items) {
    // Index items by id for fast lookup
    items.forEach((item) => this.#items.set(item.id, item));
  }

  getItem(id) {
    const item = this.#items.get(id);
    // Merge item data with done state
    return item
      ? { ...item, done: this.#doneState.get(id) ?? false }
      : undefined;
  }

  toggleItem(id) {
    if (this.#items.has(id)) {
      // Update done state and notify only subscribers for this item
      this.#doneState.set(id, !this.#doneState.get(id));
      this.#notify(id);
    }
  }

  subscribe(id, cb) {
    // Add callback to the set of subscribers for this item
    this.#subscribers.set(id, (this.#subscribers.get(id) ?? new Set()).add(cb));

    // Return unsubscribe function for cleanup
    return () => this.#subscribers.get(id)?.delete(cb);
  }

  #notify(id) {
    // Call all subscribers for this specific item
    this.#subscribers.get(id)?.forEach((cb) => cb());
  }
}

// Provide store to the component tree via context
const Context = createContext(null);

function ShoppingList({ allItems }) {
  return (
    <Context value={new Store(allItems)}>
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
    (cb) => store.subscribe(id, cb), // Subscribe function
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
