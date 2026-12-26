import type { Card, Column } from "@/types/kanban";

export function findColumnByCardId(
  columns: Column[],
  cardId: string,
): Column | undefined {
  return columns.find((col) => col.cards.some((card) => card.id === cardId));
}

export function findColumnByIdOrCardId(
  columns: Column[],
  id: string,
): Column | undefined {
  return (
    columns.find((col) => col.id === id) ?? findColumnByCardId(columns, id)
  );
}

export function renameColumn(
  columns: Column[],
  columnId: string,
  newTitle: string,
): Column[] {
  const trimmed = newTitle.trim();
  if (!trimmed) {
    return columns;
  }

  return columns.map((col) =>
    col.id === columnId ? { ...col, title: trimmed } : col,
  );
}

export function addCard(
  columns: Column[],
  columnId: string,
  title: string,
  details: string,
  id?: string,
): Column[] {
  const trimmedTitle = title.trim();
  if (!trimmedTitle) {
    return columns;
  }

  const cardId =
    id ??
    `card-${typeof crypto !== "undefined" && crypto.randomUUID ? crypto.randomUUID() : Date.now()}`;

  const newCard: Card = {
    id: cardId,
    title: trimmedTitle,
    details: details.trim(),
  };

  return columns.map((col) =>
    col.id === columnId ? { ...col, cards: [...col.cards, newCard] } : col,
  );
}

export function deleteCard(columns: Column[], cardId: string): Column[] {
  return columns.map((col) => ({
    ...col,
    cards: col.cards.filter((card) => card.id !== cardId),
  }));
}

export function moveCard(
  columns: Column[],
  activeId: string,
  overId: string,
): Column[] {
  if (activeId === overId) {
    return columns;
  }

  const sourceColumn = findColumnByCardId(columns, activeId);
  const targetColumn = findColumnByIdOrCardId(columns, overId);

  if (!sourceColumn || !targetColumn) {
    return columns;
  }

  const activeIndex = sourceColumn.cards.findIndex((c) => c.id === activeId);
  const activeCard = sourceColumn.cards[activeIndex];
  if (!activeCard) {
    return columns;
  }

  // Reordering within the same column
  if (sourceColumn.id === targetColumn.id) {
    const overCardIndex = targetColumn.cards.findIndex((c) => c.id === overId);
    const targetIndex =
      overCardIndex === -1 ? targetColumn.cards.length - 1 : overCardIndex;

    if (activeIndex === targetIndex) {
      return columns;
    }

    const updatedCards = [...sourceColumn.cards];
    updatedCards.splice(activeIndex, 1);
    updatedCards.splice(targetIndex, 0, activeCard);

    return columns.map((col) =>
      col.id === sourceColumn.id ? { ...col, cards: updatedCards } : col,
    );
  }

  // Moving across columns
  const overCardIndex = targetColumn.cards.findIndex((c) => c.id === overId);
  const insertIndex =
    overCardIndex === -1 ? targetColumn.cards.length : overCardIndex;

  return columns.map((col) => {
    if (col.id === sourceColumn.id) {
      return {
        ...col,
        cards: col.cards.filter((c) => c.id !== activeId),
      };
    }

    if (col.id === targetColumn.id) {
      const updatedCards = [...col.cards];
      updatedCards.splice(insertIndex, 0, activeCard);
      return {
        ...col,
        cards: updatedCards,
      };
    }

    return col;
  });
}
