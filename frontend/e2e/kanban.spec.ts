import { test, expect, type Page, type Locator } from "@playwright/test";

async function dragElementTo(
  page: Page,
  source: Locator,
  target: Locator,
) {
  await source.scrollIntoViewIfNeeded();
  await target.scrollIntoViewIfNeeded();

  const sourceBox = await source.boundingBox();
  const targetBox = await target.boundingBox();

  if (!sourceBox || !targetBox) {
    throw new Error("Unable to locate source or target bounding box for drag.");
  }

  const startX = sourceBox.x + sourceBox.width / 2;
  const startY = sourceBox.y + sourceBox.height / 2;
  const endX = targetBox.x + targetBox.width / 2;
  const endY = targetBox.y + targetBox.height / 2;

  await page.mouse.move(startX, startY);
  await page.mouse.down();
  // Exceed PointerSensor activation distance (5px)
  await page.mouse.move(startX + 10, startY + 10, { steps: 4 });
  await page.mouse.move(endX, endY, { steps: 18 });
  await page.waitForTimeout(100);
  await page.mouse.up();
  await page.waitForTimeout(100);
}

test.describe("Kanban Board MVP", () => {
  test("renders single board with 5 columns, dummy data, and brand palette without errors", async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on("pageerror", (err) => errors.push(err.message));
    page.on("console", (msg) => {
      if (msg.type() === "error") {
        errors.push(msg.text());
      }
    });

    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    const heading = page.getByRole("heading", {
      level: 1,
      name: "Product Delivery Board",
    });
    await expect(heading).toBeVisible();

    // Verify Dark Navy (#032147) on main heading
    await expect(heading).toHaveCSS("color", "rgb(3, 33, 71)");

    // Verify Blue Primary (#209dd7) on column count badge
    const backlogCount = page.getByTestId("column-count-col-backlog");
    await expect(backlogCount).toHaveCSS("color", "rgb(32, 157, 215)");

    // Exactly 5 columns with expected titles
    const columnHeadings = page.locator("section h2");
    await expect(columnHeadings).toHaveCount(5);
    await expect(columnHeadings).toHaveText([
      "Backlog",
      "To Do",
      "In Progress",
      "In Review",
      "Done",
    ]);

    await expect(page.getByTestId("total-cards-count")).toHaveText("12 cards");
    await expect(page.getByText("Define Q3 onboarding metrics")).toBeVisible();

    // Verify Purple Secondary (#753991) on submit button
    await page.getByTestId("add-card-trigger-col-backlog").click();
    const submitBtn = page
      .getByTestId("column-col-backlog")
      .getByRole("button", { name: "Add Card" });
    await expect(submitBtn).toHaveCSS("background-color", "rgb(117, 57, 145)");
    await page
      .getByTestId("column-col-backlog")
      .getByRole("button", { name: "Cancel" })
      .click();

    await page.screenshot({
      path: "test-results/board-desktop.png",
      fullPage: true,
    });

    expect(errors).toEqual([]);
  });

  test("renames columns inline with Enter, blur, Escape cancel, and empty rejection", async ({
    page,
  }) => {
    await page.goto("/");

    // Rename with Enter
    await page.getByRole("button", { name: "Rename column Backlog" }).click();
    const input = page.getByRole("textbox", { name: "Column title" });
    await input.fill("Intake");
    await input.press("Enter");
    await expect(
      page.getByRole("button", { name: "Rename column Intake" }),
    ).toBeVisible();

    // Rename with blur
    await page.getByRole("button", { name: "Rename column To Do" }).click();
    const blurInput = page.getByRole("textbox", { name: "Column title" });
    await blurInput.fill("Ready");
    await blurInput.blur();
    await expect(
      page.getByRole("button", { name: "Rename column Ready" }),
    ).toBeVisible();

    // Cancel with Escape
    await page
      .getByRole("button", { name: "Rename column In Progress" })
      .click();
    const cancelInput = page.getByRole("textbox", { name: "Column title" });
    await cancelInput.fill("Should Revert");
    await cancelInput.press("Escape");
    await expect(
      page.getByRole("button", { name: "Rename column In Progress" }),
    ).toBeVisible();

    // Blank rename reverts
    await page.getByRole("button", { name: "Rename column In Review" }).click();
    const emptyInput = page.getByRole("textbox", { name: "Column title" });
    await emptyInput.fill("   ");
    await emptyInput.press("Enter");
    await expect(
      page.getByRole("button", { name: "Rename column In Review" }),
    ).toBeVisible();
  });

  test("adds and deletes cards across columns", async ({ page }) => {
    await page.goto("/");

    const todoCol = page.getByTestId("column-col-todo");
    await page.getByTestId("add-card-trigger-col-todo").click();

    // Blank submission does not add card
    await todoCol.getByRole("button", { name: "Add Card" }).click();
    await expect(page.getByTestId("column-count-col-todo")).toHaveText("3");

    // Valid card creation
    await todoCol.getByLabel("Card title").fill("Finalize launch checklist");
    await todoCol
      .getByLabel("Card details")
      .fill("Confirm rollback steps and stakeholder signoff.");
    await todoCol.getByRole("button", { name: "Add Card" }).click();

    await expect(todoCol.getByText("Finalize launch checklist")).toBeVisible();
    await expect(
      todoCol.getByText("Confirm rollback steps and stakeholder signoff."),
    ).toBeVisible();
    await expect(page.getByTestId("column-count-col-todo")).toHaveText("4");
    await expect(page.getByTestId("total-cards-count")).toHaveText("13 cards");

    // Delete the newly added card
    await page
      .getByRole("button", { name: "Delete Finalize launch checklist" })
      .click();
    await expect(
      todoCol.getByText("Finalize launch checklist"),
    ).not.toBeVisible();
    await expect(page.getByTestId("column-count-col-todo")).toHaveText("3");
    await expect(page.getByTestId("total-cards-count")).toHaveText("12 cards");
  });

  test("drags and drops cards across columns, into an empty column, and reorders within a column", async ({
    page,
  }) => {
    await page.setViewportSize({ width: 1440, height: 900 });
    await page.goto("/");

    // 1. Drag card-1 from Backlog to In Progress
    const backlogCol = page.getByTestId("column-col-backlog");
    const inProgressCol = page.getByTestId("column-col-in-progress");
    await dragElementTo(
      page,
      page.getByTestId("card-card-1"),
      page.getByTestId("card-card-7"),
    );

    await expect(inProgressCol.getByTestId("card-card-1")).toBeVisible();
    await expect(backlogCol.getByTestId("card-card-1")).toHaveCount(0);
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("2");
    await expect(page.getByTestId("column-count-col-in-progress")).toHaveText(
      "3",
    );

    // 2. Empty the Done column, then drag card-2 into the empty Done column
    await page
      .getByRole("button", { name: "Delete Launch unified color tokens" })
      .click();
    await page
      .getByRole("button", { name: "Delete Configure automated E2E suite" })
      .click();

    const doneCol = page.getByTestId("column-col-done");
    await expect(page.getByTestId("column-count-col-done")).toHaveText("0");
    await expect(doneCol.getByText("Drop a card here")).toBeVisible();

    await dragElementTo(page, page.getByTestId("card-card-2"), doneCol);
    await expect(doneCol.getByTestId("card-card-2")).toBeVisible();
    await expect(page.getByTestId("column-count-col-done")).toHaveText("1");
    await expect(page.getByTestId("column-count-col-backlog")).toHaveText("1");

    // 3. Reorder cards within To Do column (move card-4 below card-6)
    const todoCol = page.getByTestId("column-col-todo");
    const initialOrder = await todoCol
      .locator("[data-card-id]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-card-id")));
    expect(initialOrder).toEqual(["card-4", "card-5", "card-6"]);

    await dragElementTo(
      page,
      page.getByTestId("card-card-4"),
      page.getByTestId("card-card-6"),
    );

    const reordered = await todoCol
      .locator("[data-card-id]")
      .evaluateAll((els) => els.map((el) => el.getAttribute("data-card-id")));
    expect(reordered[0]).not.toBe("card-4");
    expect(reordered).toContain("card-4");
    expect(reordered).toHaveLength(3);
  });

  test("resets to initial dummy data on reload (no persistence)", async ({
    page,
  }) => {
    await page.goto("/");

    await page.getByRole("button", { name: "Rename column Backlog" }).click();
    const input = page.getByRole("textbox", { name: "Column title" });
    await input.fill("Temporary Name");
    await input.press("Enter");

    await page
      .getByRole("button", { name: "Delete Launch unified color tokens" })
      .click();
    await expect(page.getByTestId("total-cards-count")).toHaveText("11 cards");

    await page.reload();

    await expect(
      page.getByRole("button", { name: "Rename column Backlog" }),
    ).toBeVisible();
    await expect(page.getByTestId("total-cards-count")).toHaveText("12 cards");
  });
});
