import { beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { Sidebar } from "@/components/layout/Sidebar";
import { useUiStore } from "@/stores/uiStore";
import { renderWithProviders } from "@/test-utils/render";

const SIDEBAR_KEY = "glimmerx:sidebar-collapsed";

const { session } = vi.hoisted(() => ({
  session: { lockSession: vi.fn() },
}));

vi.mock("@/utils/session", () => ({ lockSession: session.lockSession }));

vi.mock("sonner", () => ({
  toast: { success: vi.fn(), error: vi.fn(), warning: vi.fn() },
  Toaster: () => null,
}));

import { toast } from "sonner";

function setNarrowWindow(matches: boolean) {
  const listeners = new Set<() => void>();
  const mediaQuery = {
    matches,
    media: "(max-width: 899px)",
    onchange: null,
    addEventListener: vi.fn((_type: string, callback: () => void) => {
      listeners.add(callback);
    }),
    removeEventListener: vi.fn((_type: string, callback: () => void) => {
      listeners.delete(callback);
    }),
    addListener: vi.fn(),
    removeListener: vi.fn(),
    dispatchEvent: vi.fn(),
  };
  vi.mocked(window.matchMedia).mockReturnValue(mediaQuery);
  return {
    mediaQuery,
    emitChange: () => listeners.forEach((listener) => listener()),
  };
}

describe("Sidebar", () => {
  beforeEach(() => {
    session.lockSession.mockReset();
    session.lockSession.mockResolvedValue(true);
    useUiStore.setState({ sidebarCollapsed: null });
    localStorage.removeItem(SIDEBAR_KEY);
    setNarrowWindow(false);
  });

  it("links to every page", () => {
    renderWithProviders(<Sidebar />);

    for (const label of [
      "概览",
      "账户",
      "交易",
      "分类",
      "预算",
      "储蓄目标",
      "报表",
      "设置",
    ]) {
      expect(screen.getByRole("link", { name: label })).toBeInTheDocument();
    }
  });

  it("renders the expanded navigation by default", () => {
    renderWithProviders(<Sidebar />);

    expect(screen.getByRole("complementary", { name: "侧栏" })).toHaveClass(
      "w-52",
    );
  });

  it("renders an icon rail with accessible names when collapsed", () => {
    useUiStore.setState({ sidebarCollapsed: true });
    renderWithProviders(<Sidebar />);

    expect(screen.getByRole("complementary", { name: "侧栏" })).toHaveClass(
      "w-16",
    );
    expect(screen.getByRole("link", { name: "概览" })).toHaveAttribute(
      "data-slot",
      "tooltip-trigger",
    );
    expect(screen.getByRole("link", { name: "概览" })).not.toHaveAttribute(
      "title",
    );
    expect(screen.getByRole("link", { name: "概览" })).toHaveClass(
      "gap-2",
      "px-2",
    );
    expect(screen.getByRole("link", { name: "概览" })).not.toHaveClass(
      "justify-center",
    );
  });

  it("defaults to the icon rail in a narrow window", () => {
    setNarrowWindow(true);
    renderWithProviders(<Sidebar />);

    expect(screen.getByRole("complementary", { name: "侧栏" })).toHaveClass(
      "w-16",
    );
  });

  it("lets an explicit choice override the narrow-window default", () => {
    setNarrowWindow(true);
    useUiStore.setState({ sidebarCollapsed: false });
    renderWithProviders(<Sidebar />);

    expect(screen.getByRole("complementary", { name: "侧栏" })).toHaveClass(
      "w-52",
    );
  });

  it("reacts to width changes and removes the listener", () => {
    const { mediaQuery, emitChange } = setNarrowWindow(false);
    const { unmount } = renderWithProviders(<Sidebar />);

    expect(screen.getByRole("complementary", { name: "侧栏" })).toHaveClass(
      "w-52",
    );

    act(() => {
      mediaQuery.matches = true;
      emitChange();
    });

    expect(screen.getByRole("complementary", { name: "侧栏" })).toHaveClass(
      "w-16",
    );

    unmount();
    expect(mediaQuery.removeEventListener).toHaveBeenCalledWith(
      "change",
      expect.any(Function),
    );
  });

  it("associates a collapsed item's tooltip with the focused link", async () => {
    useUiStore.setState({ sidebarCollapsed: true });
    renderWithProviders(<Sidebar />);

    const link = screen.getByRole("link", { name: "概览" });
    fireEvent.focus(link);

    const tooltip = await screen.findByRole("tooltip");
    expect(tooltip).toHaveTextContent("概览");
    expect(link).toHaveAttribute("aria-describedby", tooltip.id);
  });

  it("locks the ledger", async () => {
    renderWithProviders(<Sidebar />);

    fireEvent.click(screen.getByRole("button", { name: "锁屏" }));

    await waitFor(() => expect(session.lockSession).toHaveBeenCalled());
  });

  it("switches to another ledger", async () => {
    renderWithProviders(<Sidebar />);

    fireEvent.click(screen.getByRole("button", { name: "切换账本" }));

    await waitFor(() => expect(session.lockSession).toHaveBeenCalled());
  });

  it("says so when the ledger refuses to lock", async () => {
    session.lockSession.mockResolvedValue(false);
    renderWithProviders(<Sidebar />);

    fireEvent.click(screen.getByRole("button", { name: "锁屏" }));

    await waitFor(() => expect(toast.error).toHaveBeenCalled());
  });
});
