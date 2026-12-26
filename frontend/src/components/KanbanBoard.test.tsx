import { describe, it, expect } from "vitest";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { KanbanBoard } from "@/components/KanbanBoard";

describe("KanbanBoard component", () => {
  it("renders a single board with 5 fixed columns and initial dummy cards", () => {
    render(<KanbanBoard />);

    expect(
      screen.getByRole("heading", { level: 1, name: "Product Delivery Board" }),
    ).toBeInTheDocument();

    const columnHeadings = screen.getAllByRole("heading", { level: 2 });
    expect(columnHeadings).toHaveLength(5);
    expect(columnHeadings.map((h) => h.textContent)).toEqual([
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ]);

    expect(screen.getByTestId("total-cards-count")).toHaveTextContent(
      "12 cards",
    );
    expect(screen.getByText("Define Q3 onboarding metrics")).toBeInTheDocument();
  });

  it("does not include search, filter, or archive controls", () => {
    render(<KanbanBoard />);

    expect(screen.queryByRole("searchbox")).not.toBeInTheDocument();
    expect(screen.queryByText(/archive/i)).not.toBeInTheDocument();
    expect(screen.queryByText(/filter/i)).not.toBeInTheDocument();
  });

  it("renames a column via Enter and cancels rename via Escape", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    await user.click(
      screen.getByRole("button", { name: "Rename column Backlog" }),
    );
    const input = screen.getByRole("textbox", { name: "Column title" });
    await user.clear(input);
    await user.type(input, "Discovery{Enter}");

    expect(
      screen.getByRole("button", { name: "Rename column Discovery" }),
    ).toBeInTheDocument();

    await user.click(
      screen.getByRole("button", { name: "Rename column Discovery" }),
    );
    const editAgain = screen.getByRole("textbox", { name: "Column title" });
    await user.clear(editAgain);
    await user.type(editAgain, "Should Not Save{Escape}");

    expect(
      screen.getByRole("button", { name: "Rename column Discovery" }),
    ).toBeInTheDocument();
  });

  it("adds a new card with title and details to a column", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    const todoColumn = screen.getByTestId("column-col-todo");
    expect(screen.getByTestId("column-count-col-todo")).toHaveTextContent("3");

    await user.click(screen.getByTestId("add-card-trigger-col-todo"));

    // Submitting with blank title keeps the form open and does not add a card
    await user.click(within(todoColumn).getByRole("button", { name: "Add Card" }));
    expect(screen.getByTestId("column-count-col-todo")).toHaveTextContent("3");

    await user.type(
      within(todoColumn).getByLabelText("Card title"),
      "Prepare investor demo",
    );
    await user.type(
      within(todoColumn).getByLabelText("Card details"),
      "Walk through core drag-and-drop workflow and board metrics.",
    );
    await user.click(within(todoColumn).getByRole("button", { name: "Add Card" }));

    expect(
      within(todoColumn).getByText("Prepare investor demo"),
    ).toBeInTheDocument();
    expect(
      within(todoColumn).getByText(
        "Walk through core drag-and-drop workflow and board metrics.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByTestId("column-count-col-todo")).toHaveTextContent("4");
    expect(screen.getByTestId("total-cards-count")).toHaveTextContent(
      "13 cards",
    );
  });

  it("deletes an existing card and updates counts", async () => {
    const user = userEvent.setup();
    render(<KanbanBoard />);

    expect(screen.getByTestId("column-count-col-done")).toHaveTextContent("2");

    await user.click(
      screen.getByRole("button", { name: "Delete Launch unified color tokens" }),
    );

    expect(
      screen.queryByText("Launch unified color tokens"),
    ).not.toBeInTheDocument();
    expect(screen.getByTestId("column-count-col-done")).toHaveTextContent("1");
    expect(screen.getByTestId("total-cards-count")).toHaveTextContent(
      "11 cards",
    );
  });
});
