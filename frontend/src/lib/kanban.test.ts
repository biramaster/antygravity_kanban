import { describe, it, expect } from "vitest";
import { createInitialBoard } from "@/data/initialBoard";
import {
  addCard,
  deleteCard,
  findColumnByCardId,
  findColumnByIdOrCardId,
  moveCard,
  renameColumn,
} from "@/lib/kanban";

describe("initial board data", () => {
  it("provides a single board with exactly 5 populated columns", () => {
    const board = createInitialBoard();
    expect(board.title).toBeTruthy();
    expect(board.columns).toHaveLength(5);

    for (const column of board.columns) {
      expect(column.id).toBeTruthy();
      expect(column.title).toBeTruthy();
      expect(column.cards.length).toBeGreaterThan(0);

      for (const card of column.cards) {
        expect(Object.keys(card).sort()).toEqual(["details", "id", "title"]);
        expect(card.title.length).toBeGreaterThan(0);
      }
    }
  });

  it("returns fresh cloned instances on each call", () => {
    const first = createInitialBoard();
    const second = createInitialBoard();
    first.columns[0].title = "Mutated";
    first.columns[0].cards[0].title = "Mutated Card";

    expect(second.columns[0].title).not.toBe("Mutated");
    expect(second.columns[0].cards[0].title).not.toBe("Mutated Card");
  });
});

describe("kanban state operations", () => {
  it("finds columns by card ID or column ID", () => {
    const { columns } = createInitialBoard();
    expect(findColumnByCardId(columns, "card-1")?.id).toBe("col-backlog");
    expect(findColumnByCardId(columns, "unknown")).toBeUndefined();
    expect(findColumnByIdOrCardId(columns, "col-done")?.id).toBe("col-done");
    expect(findColumnByIdOrCardId(columns, "card-11")?.id).toBe("col-done");
  });

  it("renames a column and trims surrounding whitespace", () => {
    const { columns } = createInitialBoard();
    const updated = renameColumn(columns, "col-backlog", "  Ideas & Intake  ");

    expect(updated[0].title).toBe("Ideas & Intake");
    expect(updated[1].title).toBe(columns[1].title);
  });

  it("ignores blank column renames", () => {
    const { columns } = createInitialBoard();
    const updated = renameColumn(columns, "col-backlog", "   ");

    expect(updated).toBe(columns);
    expect(updated[0].title).toBe("Backlog");
  });

  it("adds a new card to the target column with trimmed fields", () => {
    const { columns } = createInitialBoard();
    const initialCount = columns[1].cards.length;

    const updated = addCard(
      columns,
      "col-todo",
      "  Ship release notes  ",
      "  Publish changelog to customers  ",
      "card-custom",
    );

    expect(updated[1].cards).toHaveLength(initialCount + 1);
    expect(updated[1].cards.at(-1)).toEqual({
      id: "card-custom",
      title: "Ship release notes",
      details: "Publish changelog to customers",
    });
  });

  it("allows empty details but ignores cards with blank titles", () => {
    const { columns } = createInitialBoard();
    expect(addCard(columns, "col-todo", "   ", "Some details")).toBe(columns);

    const updated = addCard(columns, "col-todo", "Quick task", "", "card-empty-details");
    expect(updated[1].cards.at(-1)).toEqual({
      id: "card-empty-details",
      title: "Quick task",
      details: "",
    });
  });

  it("deletes an existing card from its column", () => {
    const { columns } = createInitialBoard();
    const updated = deleteCard(columns, "card-4");

    expect(updated[1].cards.some((c) => c.id === "card-4")).toBe(false);
    expect(updated[1].cards).toHaveLength(columns[1].cards.length - 1);
  });

  it("reorders cards within the same column", () => {
    const { columns } = createInitialBoard();
    const updated = moveCard(columns, "card-1", "card-3");

    expect(updated[0].cards.map((c) => c.id)).toEqual([
      "card-2",
      "card-3",
      "card-1",
    ]);
  });

  it("moves a card across columns before a target card", () => {
    const { columns } = createInitialBoard();
    const updated = moveCard(columns, "card-1", "card-5");

    expect(updated[0].cards.map((c) => c.id)).toEqual(["card-2", "card-3"]);
    expect(updated[1].cards.map((c) => c.id)).toEqual([
      "card-4",
      "card-1",
      "card-5",
      "card-6",
    ]);
  });

  it("moves a card into an empty column", () => {
    let { columns } = createInitialBoard();
    columns = deleteCard(columns, "card-11");
    columns = deleteCard(columns, "card-12");
    expect(columns[4].cards).toHaveLength(0);

    const updated = moveCard(columns, "card-1", "col-done");
    expect(updated[0].cards.some((c) => c.id === "card-1")).toBe(false);
    expect(updated[4].cards.map((c) => c.id)).toEqual(["card-1"]);
  });

  it("returns unchanged columns for same-id or unknown moves", () => {
    const { columns } = createInitialBoard();
    expect(moveCard(columns, "card-1", "card-1")).toBe(columns);
    expect(moveCard(columns, "missing", "col-todo")).toBe(columns);
    expect(moveCard(columns, "card-1", "missing")).toBe(columns);
  });
});
