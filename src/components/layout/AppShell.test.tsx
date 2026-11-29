import { beforeEach, describe, expect, it, vi } from "vitest";
import { fireEvent, screen } from "@testing-library/react";
import { renderWithProviders } from "@/test-utils/render";

vi.mock("@/components/layout/Sidebar", () => ({
  Sidebar: () => <div data-testid="sidebar" />,
}));
vi.mock("@/components/layout/Header", () => ({
  Header: ({
    onQuickAdd,
    onAiInput,
  }: {
    onQuickAdd?: () => void;
    onAiInput?: () => void;
  }) => (
    <div data-testid="header">
      <button onClick={onQuickAdd}>quick</button>
      <button onClick={onAiInput}>ai</button>
    </div>
  ),
}));
vi.mock("@/components/transactions/QuickAddDialog", () => ({
  QuickAddDialog: ({ open }: { open: boolean }) =>
    open ? <div data-testid="quick-add" /> : null,
}));
vi.mock("@/components/transactions/AiInputDialog", () => ({
  AiInputDialog: ({ open }: { open: boolean }) =>
    open ? <div data-testid="ai-input" /> : null,
}));

import { AppShell } from "@/components/layout/AppShell";
import { useUiStore } from "@/stores/uiStore";

describe("AppShell", () => {
  beforeEach(() => {
    useUiStore.setState({
      quickAddOpen: false,
      sidebarCollapsed: null,
    });
    localStorage.removeItem("glimmerx:sidebar-collapsed");
  });

  it("puts the navigation, the header and the page together", () => {
    renderWithProviders(<AppShell />);

    expect(screen.getByTestId("sidebar")).toBeInTheDocument();
    expect(screen.getByTestId("header")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "quick" })).toBeInTheDocument();
  });

  it("uses the theme card surface for page content", () => {
    renderWithProviders(<AppShell />);

    expect(screen.getByRole("main")).toHaveClass("bg-card");
  });

  it("opens the quick add dialog", () => {
    renderWithProviders(<AppShell />);

    fireEvent.click(screen.getByRole("button", { name: "quick" }));

    expect(screen.getByTestId("quick-add")).toBeInTheDocument();
  });

  it("opens the AI input", () => {
    renderWithProviders(<AppShell />);

    fireEvent.click(screen.getByRole("button", { name: "ai" }));

    expect(screen.getByTestId("ai-input")).toBeInTheDocument();
  });

  it("opens the AI input with the keyboard", () => {
    renderWithProviders(<AppShell />);

    fireEvent.keyDown(window, { key: "I", ctrlKey: true, shiftKey: true });

    expect(screen.getByTestId("ai-input")).toBeInTheDocument();
  });

  it("toggles the sidebar with Ctrl+B", () => {
    renderWithProviders(<AppShell />);

    fireEvent.keyDown(window, { key: "b", ctrlKey: true });

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(localStorage.getItem("glimmerx:sidebar-collapsed")).toBe("true");
  });

  it("toggles the sidebar with Cmd+B", () => {
    renderWithProviders(<AppShell />);

    fireEvent.keyDown(window, { key: "B", metaKey: true });

    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
  });

  it("ignores repeated sidebar shortcut keydowns", () => {
    renderWithProviders(<AppShell />);

    fireEvent.keyDown(window, { key: "b", ctrlKey: true, repeat: true });

    expect(useUiStore.getState().sidebarCollapsed).toBeNull();
  });

  it("leaves the AI input alone for unrelated shortcuts", () => {
    renderWithProviders(<AppShell />);

    fireEvent.keyDown(window, { key: "k", ctrlKey: true, shiftKey: true });

    expect(screen.queryByTestId("ai-input")).toBeNull();
  });
});
