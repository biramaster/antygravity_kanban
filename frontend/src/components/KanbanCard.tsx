"use client";

import { useSortable } from "@dnd-kit/sortable";
import { CSS } from "@dnd-kit/utilities";
import { Trash2 } from "lucide-react";
import type { Card } from "@/types/kanban";

interface KanbanCardViewProps {
  card: Card;
  onDelete?: (cardId: string) => void;
  isDragging?: boolean;
  isOverlay?: boolean;
}

export function KanbanCardView({
  card,
  onDelete,
  isDragging = false,
  isOverlay = false,
}: KanbanCardViewProps) {
  return (
    <div
      className={[
        "group relative rounded-xl border bg-white p-4 transition-all duration-150 select-none",
        isOverlay
          ? "rotate-[1.5deg] cursor-grabbing border-accent-yellow shadow-[0_18px_36px_rgba(3,33,71,0.18)]"
          : isDragging
            ? "border-dashed border-accent-yellow bg-accent-yellow/5 opacity-40 shadow-none"
            : "cursor-grab border-[#e2e8f0] shadow-[0_1px_2px_rgba(3,33,71,0.05)] hover:border-blue-primary/45 hover:shadow-[0_6px_16px_rgba(3,33,71,0.08)] active:cursor-grabbing",
      ].join(" ")}
    >
      <span
        aria-hidden="true"
        className={[
          "absolute top-3 bottom-3 left-0 w-[3px] rounded-r-full transition-colors duration-150",
          isOverlay
            ? "bg-accent-yellow"
            : "bg-transparent group-hover:bg-accent-yellow",
        ].join(" ")}
      />

      <div className="flex items-start justify-between gap-2">
        <h3 className="text-[14px] leading-snug font-semibold text-dark-navy break-words">
          {card.title}
        </h3>

        {onDelete && !isOverlay && (
          <button
            type="button"
            aria-label={`Delete ${card.title}`}
            onPointerDown={(e) => e.stopPropagation()}
            onClick={(e) => {
              e.stopPropagation();
              onDelete(card.id);
            }}
            className="shrink-0 rounded-md p-1 text-gray-text/70 opacity-60 transition-colors hover:bg-red-50 hover:text-red-600 group-hover:opacity-100 focus:opacity-100 focus:ring-2 focus:ring-blue-primary focus:outline-none"
          >
            <Trash2 className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {card.details && (
        <p className="mt-2 text-[13px] leading-relaxed text-gray-text break-words">
          {card.details}
        </p>
      )}
    </div>
  );
}

interface KanbanCardProps {
  card: Card;
  onDelete: (cardId: string) => void;
}

export function KanbanCard({ card, onDelete }: KanbanCardProps) {
  const {
    attributes,
    listeners,
    setNodeRef,
    transform,
    transition,
    isDragging,
  } = useSortable({
    id: card.id,
    attributes: {
      role: "group",
      roleDescription: "draggable card",
    },
  });

  const style = {
    transform: CSS.Transform.toString(transform),
    transition,
  };

  return (
    <article
      ref={setNodeRef}
      style={style}
      data-testid={`card-${card.id}`}
      data-card-id={card.id}
      {...attributes}
      {...listeners}
    >
      <KanbanCardView card={card} onDelete={onDelete} isDragging={isDragging} />
    </article>
  );
}
