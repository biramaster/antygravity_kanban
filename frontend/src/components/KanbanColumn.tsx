"use client";

import { useState, useRef, useEffect } from "react";
import { useDroppable } from "@dnd-kit/core";
import {
  SortableContext,
  verticalListSortingStrategy,
} from "@dnd-kit/sortable";
import { Pencil, Plus } from "lucide-react";
import type { Column } from "@/types/kanban";
import { KanbanCard } from "@/components/KanbanCard";

interface KanbanColumnProps {
  column: Column;
  isDropTarget: boolean;
  onRenameColumn: (columnId: string, newTitle: string) => void;
  onAddCard: (columnId: string, title: string, details: string) => void;
  onDeleteCard: (cardId: string) => void;
}

export function KanbanColumn({
  column,
  isDropTarget,
  onRenameColumn,
  onAddCard,
  onDeleteCard,
}: KanbanColumnProps) {
  const [isEditingTitle, setIsEditingTitle] = useState(false);
  const [titleDraft, setTitleDraft] = useState(column.title);
  const titleInputRef = useRef<HTMLInputElement>(null);

  const [isAddingCard, setIsAddingCard] = useState(false);
  const [cardTitle, setCardTitle] = useState("");
  const [cardDetails, setCardDetails] = useState("");
  const cardTitleInputRef = useRef<HTMLInputElement>(null);

  const { setNodeRef, isOver } = useDroppable({ id: column.id });
  const highlighted = isOver || isDropTarget;

  useEffect(() => {
    if (isEditingTitle) {
      titleInputRef.current?.focus();
      titleInputRef.current?.select();
    }
  }, [isEditingTitle]);

  useEffect(() => {
    if (isAddingCard) {
      cardTitleInputRef.current?.focus();
    }
  }, [isAddingCard]);

  const startEditingTitle = () => {
    setTitleDraft(column.title);
    setIsEditingTitle(true);
  };

  const commitTitle = () => {
    const trimmed = titleDraft.trim();
    if (trimmed && trimmed !== column.title) {
      onRenameColumn(column.id, trimmed);
    }
    setIsEditingTitle(false);
  };

  const cancelEditingTitle = () => {
    setTitleDraft(column.title);
    setIsEditingTitle(false);
  };

  const handleAddSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!cardTitle.trim()) {
      cardTitleInputRef.current?.focus();
      return;
    }
    onAddCard(column.id, cardTitle, cardDetails);
    setCardTitle("");
    setCardDetails("");
    setIsAddingCard(false);
  };

  const cancelAddCard = () => {
    setCardTitle("");
    setCardDetails("");
    setIsAddingCard(false);
  };

  return (
    <section
      ref={setNodeRef}
      data-testid={`column-${column.id}`}
      data-column-id={column.id}
      aria-label={column.title}
      className={[
        "flex min-h-[480px] min-w-[272px] flex-col rounded-2xl border transition-colors duration-150",
        highlighted
          ? "border-accent-yellow bg-[#fffdf5] ring-2 ring-accent-yellow/35"
          : "border-[#dce4ef] bg-[#edf2f8]/80",
      ].join(" ")}
    >
      <div
        className={[
          "h-1 w-full rounded-t-2xl transition-colors duration-150",
          highlighted ? "bg-accent-yellow" : "bg-blue-primary",
        ].join(" ")}
      />

      <header className="flex items-center justify-between gap-2 px-4 pt-3.5 pb-3">
        {isEditingTitle ? (
          <input
            ref={titleInputRef}
            type="text"
            aria-label="Column title"
            value={titleDraft}
            onChange={(e) => setTitleDraft(e.target.value)}
            onBlur={commitTitle}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                commitTitle();
              } else if (e.key === "Escape") {
                e.preventDefault();
                cancelEditingTitle();
              }
            }}
            className="w-full rounded-lg border border-blue-primary bg-white px-2.5 py-1 text-[15px] font-semibold text-dark-navy shadow-xs focus:ring-2 focus:ring-blue-primary/30 focus:outline-none"
          />
        ) : (
          <h2 className="min-w-0 flex-1">
            <button
              type="button"
              onClick={startEditingTitle}
              aria-label={`Rename column ${column.title}`}
              className="group/title flex max-w-full items-center gap-1.5 rounded-md px-1 py-0.5 text-left text-[15px] font-semibold tracking-tight text-dark-navy transition-colors hover:text-blue-primary focus:ring-2 focus:ring-blue-primary focus:outline-none"
            >
              <span className="truncate">{column.title}</span>
              <Pencil className="h-3.5 w-3.5 shrink-0 text-gray-text opacity-0 transition-opacity group-hover/title:opacity-100 group-focus-visible/title:opacity-100" />
            </button>
          </h2>
        )}

        <span
          data-testid={`column-count-${column.id}`}
          className="shrink-0 rounded-full bg-blue-primary/12 px-2.5 py-0.5 text-xs font-semibold text-blue-primary tabular-nums"
        >
          {column.cards.length}
        </span>
      </header>

      <div className="flex flex-1 flex-col gap-3 px-3 pb-3">
        <SortableContext
          items={column.cards.map((c) => c.id)}
          strategy={verticalListSortingStrategy}
        >
          {column.cards.length === 0 ? (
            <div
              className={[
                "flex flex-1 min-h-[120px] items-center justify-center rounded-xl border-2 border-dashed px-4 text-center text-xs font-medium transition-colors",
                highlighted
                  ? "border-accent-yellow bg-accent-yellow/10 text-dark-navy"
                  : "border-[#cfd9e6] text-gray-text",
              ].join(" ")}
            >
              Drop a card here
            </div>
          ) : (
            column.cards.map((card) => (
              <KanbanCard key={card.id} card={card} onDelete={onDeleteCard} />
            ))
          )}
        </SortableContext>
      </div>

      <footer className="px-3 pb-3">
        {isAddingCard ? (
          <form
            onSubmit={handleAddSubmit}
            onKeyDown={(e) => {
              if (e.key === "Escape") {
                cancelAddCard();
              }
            }}
            className="rounded-xl border border-[#d6e0ec] bg-white p-3 shadow-sm"
          >
            <input
              ref={cardTitleInputRef}
              type="text"
              placeholder="Card title"
              aria-label="Card title"
              value={cardTitle}
              onChange={(e) => setCardTitle(e.target.value)}
              className="w-full rounded-lg border border-[#d8e0ea] px-2.5 py-2 text-[13px] font-medium text-dark-navy placeholder:text-gray-text/80 focus:border-blue-primary focus:ring-2 focus:ring-blue-primary/20 focus:outline-none"
            />
            <textarea
              rows={2}
              placeholder="Details"
              aria-label="Card details"
              value={cardDetails}
              onChange={(e) => setCardDetails(e.target.value)}
              className="mt-2 w-full resize-none rounded-lg border border-[#d8e0ea] px-2.5 py-2 text-[13px] text-dark-navy placeholder:text-gray-text/80 focus:border-blue-primary focus:ring-2 focus:ring-blue-primary/20 focus:outline-none"
            />
            <div className="mt-2.5 flex items-center gap-2">
              <button
                type="submit"
                className="rounded-lg bg-purple-secondary px-3.5 py-1.5 text-xs font-semibold text-white shadow-xs transition-colors hover:bg-[#5e2d75] focus:ring-2 focus:ring-purple-secondary/40 focus:outline-none"
              >
                Add Card
              </button>
              <button
                type="button"
                onClick={cancelAddCard}
                className="rounded-lg px-2.5 py-1.5 text-xs font-medium text-gray-text transition-colors hover:bg-[#f1f5f9] hover:text-dark-navy focus:ring-2 focus:ring-blue-primary/30 focus:outline-none"
              >
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button
            type="button"
            data-testid={`add-card-trigger-${column.id}`}
            onClick={() => setIsAddingCard(true)}
            className="flex w-full items-center justify-center gap-1.5 rounded-xl border border-transparent bg-white/75 px-3 py-2 text-[13px] font-medium text-blue-primary transition-all hover:border-blue-primary/30 hover:bg-white hover:shadow-xs focus:ring-2 focus:ring-blue-primary/30 focus:outline-none"
          >
            <Plus className="h-4 w-4" />
            <span>Add card</span>
          </button>
        )}
      </footer>
    </section>
  );
}
