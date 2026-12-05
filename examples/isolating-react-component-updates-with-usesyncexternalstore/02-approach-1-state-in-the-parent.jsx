import { memo, useCallback, useState } from "react";

// #region list
function ShoppingList({ allItems }) {
  // Track done status in a Map, keyed by item id
  const [doneState, setDoneState] = useState(() => new Map());

  // Cache the toggle function to keep ShoppingItem props stable
  const handleToggle = useCallback((id) => {
    setDoneState((previous) => {
      // Create a new Map to trigger a state update
      const next = new Map(previous);
      next.set(id, !previous.get(id));
      return next;
    });
  }, []);

  return (
    <ul>
      {/* Map over all items, passing done state as a prop */}
      {allItems.map((item) => (
        <ShoppingItem
          key={item.id}
          id={item.id}
          description={item.description}
          done={doneState.get(item.id) ?? false}
          onToggle={handleToggle}
        />
      ))}
    </ul>
  );
}

// Wrap in memo to skip re-render if props are unchanged
const ShoppingItem = memo(function ShoppingItem({
  id,
  description,
  done,
  onToggle,
}) {
  return (
    <li>
      <button
        onClick={() => onToggle(id)}
        aria-pressed={done}
        aria-label={`Set ${description} done`}>
        <span style={{ textDecoration: done ? "line-through" : "none" }}>
          {description}
        </span>
      </button>
    </li>
  );
});
// #endregion

export { ShoppingList };
