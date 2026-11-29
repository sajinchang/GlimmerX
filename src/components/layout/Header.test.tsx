import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { Header } from "@/components/layout/Header";
import { useUiStore } from "@/stores/uiStore";
import { renderWithProviders } from "@/test-utils/render";

describe("Header", () => {
  beforeEach(() => {
    useUiStore.setState({ sidebarCollapsed: null });
    localStorage.removeItem("glimmerx:sidebar-collapsed");
  });

  it("names the page it is on", () => {
    renderWithProviders(<Header />, { route: "/transactions" });

    expect(screen.getByRole("heading", { name: "交易" })).toBeInTheDocument();
  });

  it("names the savings page", () => {
    renderWithProviders(<Header />, { route: "/savings" });

    expect(
      screen.getByRole("heading", { name: "储蓄目标" }),
    ).toBeInTheDocument();
  });

  it("falls back to the app name on a page it does not know", () => {
    renderWithProviders(<Header />, { route: "/nowhere" });

    expect(
      screen.getByRole("heading", { name: "GlimmerX" }),
    ).toBeInTheDocument();
  });

  it("provides a native window drag region", () => {
    const { container } = renderWithProviders(<Header />);

    const header = screen.getByRole("banner");
    expect(header).toHaveAttribute("data-tauri-drag-region");
    expect(
      container.querySelectorAll("[data-tauri-drag-region]").length,
    ).toBeGreaterThan(1);
    expect(screen.getByRole("heading")).toHaveAttribute(
      "data-tauri-drag-region",
    );
  });

  it("keeps header actions outside the drag region", () => {
    renderWithProviders(<Header onQuickAdd={vi.fn()} />);

    expect(
      screen
        .getByRole("button", { name: "快速记账" })
        .closest('[data-tauri-drag-region="false"]'),
    ).not.toBeNull();
  });

  it("collapses the sidebar and persists the choice", () => {
    renderWithProviders(<Header />);

    const collapse = screen.getByRole("button", { name: "收缩侧栏" });
    expect(collapse).toHaveAttribute("aria-expanded", "true");
    expect(collapse).toHaveAttribute("aria-controls", "app-navigation");
    expect(collapse).not.toHaveAttribute("title");

    fireEvent.click(collapse);

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(localStorage.getItem("glimmerx:sidebar-collapsed")).toBe("true");
    expect(screen.getByRole("button", { name: "展开侧栏" })).toHaveAttribute(
      "aria-expanded",
      "false",
    );
    expect(screen.getByRole("button", { name: "展开侧栏" })).toHaveAttribute(
      "data-size",
      "icon",
    );
  });

  it("opens the quick add dialog", () => {
    const onQuickAdd = vi.fn();
    renderWithProviders(<Header onQuickAdd={onQuickAdd} />);

    fireEvent.click(screen.getByRole("button", { name: "快速记账" }));

    expect(onQuickAdd).toHaveBeenCalled();
  });

  it("opens the AI input", () => {
    const onAiInput = vi.fn();
    renderWithProviders(<Header onAiInput={onAiInput} />);

    fireEvent.click(screen.getByRole("button", { name: "一句话记账" }));

    expect(onAiInput).toHaveBeenCalled();
  });

  it("hides the actions it was not given", () => {
    renderWithProviders(<Header />);

    expect(screen.queryByRole("button", { name: "快速记账" })).toBeNull();
    expect(screen.queryByRole("button", { name: "一句话记账" })).toBeNull();
  });
});
