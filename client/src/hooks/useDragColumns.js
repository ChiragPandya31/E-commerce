import { useState } from "react";

export default function useDragColumns(initialColumns) {
  const [columns, setColumns] = useState(initialColumns);
  const [dragIndex, setDragIndex] = useState(null);

  const onDragStart = (index) => {
    setDragIndex(index);
  };

  const onDrop = (index) => {
    if (dragIndex === null || dragIndex === index) return;

    const updated = [...columns];
    const [moved] = updated.splice(dragIndex, 1);
    updated.splice(index, 0, moved);

    setColumns(updated);
    setDragIndex(null);
  };

  return {
    columns,
    onDragStart,
    onDrop,
  };
}
