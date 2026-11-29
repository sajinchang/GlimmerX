import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { TransactionCard } from "@/components/transactions/TransactionCard";
import { renderWithProviders } from "@/test-utils/render";
import type { TransactionListItem } from "@/types";

const { navigate } = vi.hoisted(() => ({ navigate: vi.fn() }));

vi.mock("react-router", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react-router")>();
  return { ...actual, useNavigate: () => navigate };
});

function transaction(
  overrides: Partial<TransactionListItem> = {},
): TransactionListItem {
  return {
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
    ...overrides,
  };
}

describe("TransactionCard", () => {
  beforeEach(() => {
    navigate.mockReset();
  });

  it("shows the transaction with a signed expense amount", () => {
    renderWithProviders(<TransactionCard transaction={transaction()} />);

    expect(screen.getByText("买菜")).toBeInTheDocument();
    expect(screen.getByText("-¥50.00")).toBeInTheDocument();
    expect(screen.getByText(/🍚 餐饮/)).toBeInTheDocument();
  });

  it("shows income with an explicit positive sign", () => {
    renderWithProviders(
      <TransactionCard
        transaction={transaction({ displayAmount: 5000, flowAmount: 5000 })}
      />,
    );

    expect(screen.getByText("+¥50.00")).toBeInTheDocument();
  });

  it("keeps transfers neutral and shows the transferred amount", () => {
    renderWithProviders(
      <TransactionCard
        transaction={transaction({
          categoryNames: [],
          categoryIcon: null,
          displayAmount: 5000,
          flowAmount: 0,
        })}
      />,
    );

    expect(screen.getByText("¥50.00")).toBeInTheDocument();
  });

  it("compresses postings into an account path without repeating amounts", () => {
    renderWithProviders(
      <TransactionCard
        transaction={transaction({
          postingsSummary: [
            { accountName: "餐饮", amount: -5000 },
            { accountName: "现金", amount: 5000 },
          ],
        })}
      />,
    );

    expect(screen.getByText("餐饮 → 现金")).toBeInTheDocument();
    expect(screen.queryByText("餐饮 -¥50.00")).toBeNull();
    expect(screen.queryByText("现金 ¥50.00")).toBeNull();
  });

  it("counts the categories of a split transaction", () => {
    renderWithProviders(
      <TransactionCard
        transaction={transaction({
          categoryNames: ["餐饮", "交通", "购物"],
          categoryIcon: null,
        })}
      />,
    );

    expect(screen.getByText(/餐饮、交通 等 1 项/)).toBeInTheDocument();
  });

  it("keeps the transaction without a description readable", () => {
    renderWithProviders(
      <TransactionCard transaction={transaction({ description: "" })} />,
    );

    expect(screen.getByText("无描述")).toBeInTheDocument();
  });

  it("hides the category of a transaction without one", () => {
    renderWithProviders(
      <TransactionCard
        transaction={transaction({ categoryNames: [], categoryIcon: null })}
      />,
    );

    expect(screen.queryByText(/🍚 餐饮/)).toBeNull();
  });

  it("does not repeat the date group or creation metadata in the row", () => {
    renderWithProviders(<TransactionCard transaction={transaction()} />);

    expect(screen.queryByText(/录入/)).toBeNull();
    expect(screen.queryByText("11-05")).toBeNull();
  });

  it("exposes the row as a keyboard-accessible link", () => {
    renderWithProviders(<TransactionCard transaction={transaction()} />);

    const link = screen.getByRole("link", { name: /买菜/ });
    expect(link).toHaveAttribute("tabindex", "0");

    fireEvent.keyDown(link, { key: "Enter" });
    fireEvent.keyDown(link, { key: " " });

    expect(navigate).toHaveBeenNthCalledWith(1, "/transactions/t1");
    expect(navigate).toHaveBeenNthCalledWith(2, "/transactions/t1");
  });

  it("opens the transaction when it is pressed", () => {
    renderWithProviders(<TransactionCard transaction={transaction()} />);

    fireEvent.click(screen.getByText("买菜"));

    expect(navigate).toHaveBeenCalledWith("/transactions/t1");
    expect(screen.getByText("买菜")).toBeInTheDocument();
  });

  it("shows the edit and delete actions while the pointer is over it", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderWithProviders(
      <TransactionCard
        transaction={transaction()}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    expect(screen.queryByRole("button")).toBeNull();

    fireEvent.mouseEnter(screen.getByText("买菜"));
    const buttons = screen.getAllByRole("button");
    expect(buttons).toHaveLength(2);

    fireEvent.click(buttons[0] as HTMLElement);
    expect(onEdit).toHaveBeenCalled();

    fireEvent.click(buttons[1] as HTMLElement);
    expect(onDelete).toHaveBeenCalled();
  });

  it("keeps keyboard activation on the row actions", () => {
    const onEdit = vi.fn();
    const onDelete = vi.fn();
    renderWithProviders(
      <TransactionCard
        transaction={transaction()}
        onEdit={onEdit}
        onDelete={onDelete}
      />,
    );

    fireEvent.mouseEnter(screen.getByText("买菜"));
    const edit = screen.getByRole("button", { name: "编辑" });
    const remove = screen.getByRole("button", { name: "删除" });

    fireEvent.keyDown(edit, { key: "Enter" });
    fireEvent.keyDown(remove, { key: " " });

    expect(navigate).not.toHaveBeenCalled();

    fireEvent.click(edit);
    fireEvent.click(remove);

    expect(onEdit).toHaveBeenCalledWith(transaction());
    expect(onDelete).toHaveBeenCalledWith(transaction());
    expect(navigate).not.toHaveBeenCalled();
  });

  it("hides the actions again when the pointer leaves", () => {
    renderWithProviders(
      <TransactionCard transaction={transaction()} onEdit={vi.fn()} />,
    );

    fireEvent.mouseEnter(screen.getByText("买菜"));
    expect(screen.getAllByRole("button")).toHaveLength(1);

    fireEvent.mouseLeave(screen.getByText("买菜"));
    expect(screen.queryByRole("button")).toBeNull();
  });
});
