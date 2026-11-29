import { describe, expect, it, vi } from "vitest";
import { fireEvent, screen, waitFor } from "@testing-library/react";
import { TransactionFilterPanel } from "@/components/transactions/TransactionFilterPanel";
import { renderWithProviders } from "@/test-utils/render";
import { clickOption, openSelect } from "@/test-utils/radix";
import type { EnhancedTransactionFilter } from "@/types";

const ACCOUNTS = [
  { id: "a1", name: "现金" },
  { id: "a2", name: "银行卡" },
];

const CATEGORIES = [
  { id: "c1", name: "餐饮", icon: "🍚" },
  { id: "c2", name: "交通", icon: null },
];

function renderPanel(filter: EnhancedTransactionFilter = {}) {
  const onChange = vi.fn();
  const onClearFilter = vi.fn();
  const view = renderWithProviders(
    <TransactionFilterPanel
      filter={filter}
      accounts={ACCOUNTS as never}
      categories={CATEGORIES as never}
      onClearFilter={onClearFilter}
      onChange={onChange}
    />,
  );
  return { ...view, onChange, onClearFilter };
}

function openAmountFilters() {
  fireEvent.click(screen.getByRole("button", { name: "更多筛选" }));
}

describe("TransactionFilterPanel", () => {
  it("keeps primary filters visible and folds away the amount range", () => {
    renderPanel();

    expect(screen.getByText("日期")).toBeInTheDocument();
    expect(screen.getByText("账户")).toBeInTheDocument();
    expect(screen.getByText("分类")).toBeInTheDocument();
    expect(
      screen.getByRole("button", { name: "更多筛选" }),
    ).toBeInTheDocument();
    expect(screen.queryByText("金额")).toBeNull();
    expect(screen.queryByRole("button", { name: "清除筛选" })).toBeNull();
  });

  it("offers a clear button once a filter is set", () => {
    const { onClearFilter } = renderPanel({ accountId: "a1" });

    fireEvent.click(screen.getByRole("button", { name: "清除筛选" }));
    expect(onClearFilter).toHaveBeenCalled();
  });

  it("shows the amount bounds that are already set", () => {
    renderPanel({ minAmount: 1000, maxAmount: 200000 });
    openAmountFilters();

    expect(screen.getByPlaceholderText("最小")).toHaveValue(10);
    expect(screen.getByPlaceholderText("最大")).toHaveValue(2000);
  });

  it("turns a typed amount into cents", () => {
    const { onChange } = renderPanel();
    openAmountFilters();

    const min = screen.getByPlaceholderText("最小");
    fireEvent.change(min, { target: { value: "12.34" } });
    fireEvent.blur(min);

    expect(onChange).toHaveBeenCalledWith({ minAmount: 1234 });
  });

  it("names the amount dialog and both inputs", () => {
    renderPanel();
    openAmountFilters();

    expect(screen.getByRole("dialog", { name: "金额" })).toBeInTheDocument();
    expect(
      screen.getByRole("spinbutton", { name: "最小" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("spinbutton", { name: "最大" }),
    ).toBeInTheDocument();
  });

  it("commits an amount draft when dismissed with Escape", () => {
    const { onChange } = renderPanel();
    openAmountFilters();

    const min = screen.getByPlaceholderText("最小");
    fireEvent.change(min, { target: { value: "12.34" } });
    fireEvent.keyDown(min, { key: "Escape" });

    expect(onChange).toHaveBeenCalledWith({ minAmount: 1234 });
  });

  it("commits an amount draft when dismissed by an outside click", async () => {
    const { onChange } = renderPanel();
    openAmountFilters();

    const min = screen.getByPlaceholderText("最小");
    fireEvent.change(min, { target: { value: "12.34" } });

    await waitFor(() => {
      fireEvent.pointerDown(document.body, {
        button: 0,
        ctrlKey: false,
        pointerType: "mouse",
      });
      expect(onChange).toHaveBeenCalledWith({ minAmount: 1234 });
    });
  });

  it("clears an emptied amount", () => {
    const { onChange } = renderPanel({ minAmount: 1000 });
    openAmountFilters();

    const min = screen.getByPlaceholderText("最小");
    fireEvent.change(min, { target: { value: "" } });
    fireEvent.blur(min);

    expect(onChange).toHaveBeenCalledWith({ minAmount: undefined });
  });

  it("ignores a negative amount", () => {
    const { onChange } = renderPanel();
    openAmountFilters();

    const min = screen.getByPlaceholderText("最小");
    fireEvent.change(min, { target: { value: "-5" } });
    fireEvent.blur(min);

    expect(onChange).not.toHaveBeenCalled();
  });

  it("sets the maximum amount as well", () => {
    const { onChange } = renderPanel();
    openAmountFilters();

    const max = screen.getByPlaceholderText("最大");
    fireEvent.change(max, { target: { value: "99.99" } });
    fireEvent.blur(max);

    expect(onChange).toHaveBeenCalledWith({ maxAmount: 9999 });
  });

  it("picks an account from the list", async () => {
    const { onChange } = renderPanel();

    const triggers = screen.getAllByRole("combobox");
    await openSelect(triggers[0] as HTMLElement);
    clickOption("银行卡");

    expect(onChange).toHaveBeenCalledWith({ accountId: "a2" });
  });

  it("goes back to every account", async () => {
    const { onChange } = renderPanel({ accountId: "a2" });

    const triggers = screen.getAllByRole("combobox");
    await openSelect(triggers[0] as HTMLElement);
    clickOption("全部账户");

    expect(onChange).toHaveBeenCalledWith({ accountId: undefined });
  });

  it("picks a category from the list", async () => {
    const { onChange } = renderPanel();

    const triggers = screen.getAllByRole("combobox");
    await openSelect(triggers[1] as HTMLElement);
    clickOption("交通");

    expect(onChange).toHaveBeenCalledWith({ categoryId: "c2" });
  });
});
