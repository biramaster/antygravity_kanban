import type { BoardData } from "@/types/kanban";

const INITIAL_BOARD: BoardData = {
  title: "Product Delivery Board",
  columns: [
    {
      id: "col-backlog",
      title: "Backlog",
      cards: [
        {
          id: "card-1",
          title: "Define Q3 onboarding metrics",
          details:
            "Align with product analytics on activation funnel milestones and weekly retention targets.",
        },
        {
          id: "card-2",
          title: "Audit mobile navigation patterns",
          details:
            "Review thumb-zone ergonomics across tablet and narrow viewport breakpoints.",
        },
        {
          id: "card-3",
          title: "Draft enterprise SLA documentation",
          details:
            "Summarize uptime commitments, support response windows, and incident escalation paths.",
        },
      ],
    },
    {
      id: "col-todo",
      title: "To Do",
      cards: [
        {
          id: "card-4",
          title: "Design billing summary layout",
          details:
            "Prepare clean invoice breakdown cards with clear line-item totals and export action.",
        },
        {
          id: "card-5",
          title: "Standardize form validation copy",
          details:
            "Unify error tone and inline helper text across account and workspace settings.",
        },
        {
          id: "card-6",
          title: "Benchmark API response latency",
          details:
            "Capture p95 timings for core read endpoints under expected peak concurrency.",
        },
      ],
    },
    {
      id: "col-in-progress",
      title: "In Progress",
      cards: [
        {
          id: "card-7",
          title: "Build interactive workflow canvas",
          details:
            "Implement responsive column layout with smooth card dragging and keyboard navigation.",
        },
        {
          id: "card-8",
          title: "Refine brand typography scale",
          details:
            "Tune heading hierarchy, line heights, and contrast ratios for high-density views.",
        },
      ],
    },
    {
      id: "col-review",
      title: "In Review",
      cards: [
        {
          id: "card-9",
          title: "Update webhook retry policy",
          details:
            "Verify exponential backoff intervals and dead-letter alerting in staging.",
        },
        {
          id: "card-10",
          title: "Accessibility pass on modal flows",
          details:
            "Confirm focus trapping, Escape dismissal, and screen reader labels across dialogs.",
        },
      ],
    },
    {
      id: "col-done",
      title: "Done",
      cards: [
        {
          id: "card-11",
          title: "Launch unified color tokens",
          details:
            "Published navy, blue, purple, and accent yellow tokens across core UI components.",
        },
        {
          id: "card-12",
          title: "Configure automated E2E suite",
          details:
            "Verified end-to-end user journeys in headless Chromium prior to release.",
        },
      ],
    },
  ],
};

export function createInitialBoard(): BoardData {
  return {
    title: INITIAL_BOARD.title,
    columns: INITIAL_BOARD.columns.map((column) => ({
      ...column,
      cards: column.cards.map((card) => ({ ...card })),
    })),
  };
}
