import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { VirtualTransactionList } from "@/components/transactions/VirtualTransactionList";
import { renderWithProviders } from "@/test-utils/render";
import type { VirtualListItem } from "@/utils/virtualList";
import type { TransactionListItem } from "@/types";

const TRANSACTION: TransactionListItem = {
  id: "t1",
  date: "2026-11-05",
  description: "买菜",
  categoryNames: ["餐饮"],
  categoryIcon: "🍚",
  postingsSummary: [],
  displayAmount: 5000,
  flowAmount: -5000,
  createdAt: "2026-11-05T10:00:00+08:00",
  updatedAt: "2026-11-05T10:00:00+08:00",
};

const ITEMS: VirtualListItem[] = [
  { type: "date-header", date: "2026-11-05" },
  { type: "transaction", data: TRANSACTION, date: "2026-11-05" },
];

describe("VirtualTransactionList layout", () => {
  beforeEach(() => {
    vi.spyOn(HTMLElement.prototype, "offsetWidth", "get").mockReturnValue(800);
    vi.spyOn(HTMLElement.prototype, "offsetHeight", "get").mockReturnValue(600);
    vi.spyOn(HTMLElement.prototype, "getBoundingClientRect").mockReturnValue({
      x: 0,
      y: 0,
      top: 0,
      left: 0,
      right: 800,
      bottom: 600,
      width: 800,
      height: 600,
      toJSON: () => ({}),
    });
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("measures date headers and transaction rows with the real virtualizer", async () => {
    const { container } = renderWithProviders(
      <VirtualTransactionList
        items={ITEMS}
        hasNextPage={false}
        isFetchingNextPage={false}
        fetchNextPage={vi.fn()}
      />,
    );

    expect(await screen.findByText("买菜")).toBeInTheDocument();
    const rows = container.querySelectorAll('div[style*="translateY"]');
    expect(rows[0]).toHaveStyle({ height: "44px" });
    expect(rows[1]).toHaveStyle({ height: "52px" });
  });
});
