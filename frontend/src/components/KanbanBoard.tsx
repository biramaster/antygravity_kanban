"use client";

import { useState, useCallback } from "react";
import {
  DndContext,
  DragOverlay,
  KeyboardSensor,
  PointerSensor,
  closestCorners,
  pointerWithin,
  useSensor,
  useSensors,
  type CollisionDetection,
  type DragEndEvent,
  type DragOverEvent,
  type DragStartEvent,
} from "@dnd-kit/core";
import { sortableKeyboardCoordinates } from "@dnd-kit/sortable";
import { createInitialBoard } from "@/data/initialBoard";
import {
  addCard,
  deleteCard,
  findColumnByCardId,
  findColumnByIdOrCardId,
  moveCard,
  renameColumn,
} from "@/lib/kanban";
import type { BoardData, Card } from "@/types/kanban";
import { KanbanColumn } from "@/components/KanbanColumn";
import { KanbanCardView } from "@/components/KanbanCard";

export function KanbanBoard() {
  const [board, setBoard] = useState<BoardData>(() => createInitialBoard());
  const [activeCardId, setActiveCardId] = useState<string | null>(null);
  const [overColumnId, setOverColumnId] = useState<string | null>(null);

  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: { distance: 5 },
    }),
    useSensor(KeyboardSensor, {
      coordinateGetter: sortableKeyboardCoordinates,
    }),
  );

  const columnIds = new Set(board.columns.map((c) => c.id));

  const collisionDetection: CollisionDetection = useCallback(
    (args) => {
      const pointerCollisions = pointerWithin(args);
      if (pointerCollisions.length > 0) {
        const cardCollision = pointerCollisions.find(
          (collision) => !columnIds.has(String(collision.id)),
        );
        return cardCollision ? [cardCollision] : [pointerCollisions[0]];
      }
      return closestCorners(args);
    },
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [board.columns],
  );

  const activeCard: Card | undefined = activeCardId
    ? board.columns
        .flatMap((col) => col.cards)
        .find((card) => card.id === activeCardId)
    : undefined;

  const totalCards = board.columns.reduce(
    (sum, col) => sum + col.cards.length,
    0,
  );

  const handleRenameColumn = (columnId: string, newTitle: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: renameColumn(prev.columns, columnId, newTitle),
    }));
  };

  const handleAddCard = (columnId: string, title: string, details: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: addCard(prev.columns, columnId, title, details),
    }));
  };

  const handleDeleteCard = (cardId: string) => {
    setBoard((prev) => ({
      ...prev,
      columns: deleteCard(prev.columns, cardId),
    }));
  };

  const handleDragStart = ({ active }: DragStartEvent) => {
    setActiveCardId(String(active.id));
  };

  const handleDragOver = ({ active, over }: DragOverEvent) => {
    if (!over) {
      setOverColumnId(null);
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    const currentTargetCol = findColumnByIdOrCardId(board.columns, overId);
    setOverColumnId(currentTargetCol?.id ?? null);

    setBoard((prev) => {
      const sourceCol = findColumnByCardId(prev.columns, activeId);
      const targetCol = findColumnByIdOrCardId(prev.columns, overId);

      if (!sourceCol || !targetCol || sourceCol.id === targetCol.id) {
        return prev;
      }

      return {
        ...prev,
        columns: moveCard(prev.columns, activeId, overId),
      };
    });
  };

  const handleDragEnd = ({ active, over }: DragEndEvent) => {
    setActiveCardId(null);
    setOverColumnId(null);

    if (!over) {
      return;
    }

    const activeId = String(active.id);
    const overId = String(over.id);

    if (activeId !== overId) {
      setBoard((prev) => ({
        ...prev,
        columns: moveCard(prev.columns, activeId, overId),
      }));
    }
  };

  const handleDragCancel = () => {
    setActiveCardId(null);
    setOverColumnId(null);
  };

  return (
    <div className="flex min-h-screen flex-col bg-[#f4f7fb]">
      <div className="h-[3px] w-full bg-accent-yellow" />

      <header className="border-b border-[#e2e8f0] bg-white px-6 py-4 shadow-[0_1px_3px_rgba(3,33,71,0.04)]">
        <div className="mx-auto flex max-w-[1640px] flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-3.5">
            <div
              aria-hidden="true"
              className="flex h-9 w-9 items-center justify-center rounded-xl bg-dark-navy shadow-xs"
            >
              <div className="flex items-end gap-[3px]">
                <span className="h-4 w-1 rounded-full bg-white" />
                <span className="h-2.5 w-1 rounded-full bg-blue-primary" />
                <span className="h-3.5 w-1 rounded-full bg-accent-yellow" />
              </div>
            </div>
            <div>
              <h1 className="text-xl font-bold tracking-tight text-dark-navy">
                {board.title}
              </h1>
              <p className="text-xs text-gray-text">
                Drag cards across stages or click any column title to rename
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 rounded-full border border-[#e2e8f0] bg-[#f8fafc] px-3.5 py-1.5">
            <span
              aria-hidden="true"
              className="h-2 w-2 rounded-full bg-blue-primary"
            />
            <span
              data-testid="total-cards-count"
              className="text-xs font-semibold text-dark-navy tabular-nums"
            >
              {totalCards} {totalCards === 1 ? "card" : "cards"}
            </span>
          </div>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-[1640px] flex-1 flex-col px-6 py-6">
        <DndContext
          id="kanban-board-dnd"
          sensors={sensors}
          collisionDetection={collisionDetection}
          onDragStart={handleDragStart}
          onDragOver={handleDragOver}
          onDragEnd={handleDragEnd}
          onDragCancel={handleDragCancel}
        >
          <div className="grid flex-1 grid-cols-[repeat(5,minmax(268px,1fr))] gap-4 overflow-x-auto pb-2">
            {board.columns.map((column) => (
              <KanbanColumn
                key={column.id}
                column={column}
                isDropTarget={overColumnId === column.id && activeCardId !== null}
                onRenameColumn={handleRenameColumn}
                onAddCard={handleAddCard}
                onDeleteCard={handleDeleteCard}
              />
            ))}
          </div>

          <DragOverlay>
            {activeCard ? <KanbanCardView card={activeCard} isOverlay /> : null}
          </DragOverlay>
        </DndContext>
      </main>
    </div>
  );
}
