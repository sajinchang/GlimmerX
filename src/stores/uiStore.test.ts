import { describe, it, expect, beforeEach, vi } from "vitest";
import { useUiStore } from "@/stores/uiStore";

const SIDEBAR_KEY = "glimmerx:sidebar-collapsed";

beforeEach(() => {
  useUiStore.setState({ quickAddOpen: false, sidebarCollapsed: null });
  localStorage.removeItem(SIDEBAR_KEY);
});

describe("useUiStore", () => {
  it("opens and closes the quick-add dialog", () => {
    useUiStore.getState().setQuickAddOpen(true);
    expect(useUiStore.getState().quickAddOpen).toBe(true);

    useUiStore.getState().closeQuickAdd();
    expect(useUiStore.getState().quickAddOpen).toBe(false);
  });

  it("treats closeQuickAdd as idempotent", () => {
    useUiStore.getState().closeQuickAdd();
    useUiStore.getState().closeQuickAdd();
    expect(useUiStore.getState().quickAddOpen).toBe(false);
  });

  it("persists an explicit sidebar choice", () => {
    useUiStore.getState().setSidebarCollapsed(true);
    expect(useUiStore.getState().sidebarCollapsed).toBe(true);
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe("true");

    useUiStore.getState().setSidebarCollapsed(false);
    expect(useUiStore.getState().sidebarCollapsed).toBe(false);
    expect(localStorage.getItem(SIDEBAR_KEY)).toBe("false");
  });

  it("leaves the sidebar in automatic mode without a saved choice", () => {
    expect(useUiStore.getState().sidebarCollapsed).toBeNull();
    expect(localStorage.getItem(SIDEBAR_KEY)).toBeNull();
  });

  it("rehydrates a saved sidebar choice on module load", async () => {
    localStorage.setItem(SIDEBAR_KEY, "true");
    vi.resetModules();

    const { useUiStore: rehydratedStore } = await import("@/stores/uiStore");

    expect(rehydratedStore.getState().sidebarCollapsed).toBe(true);
  });

  it("ignores an invalid saved sidebar choice", async () => {
    localStorage.setItem(SIDEBAR_KEY, "expanded");
    vi.resetModules();

    const { useUiStore: rehydratedStore } = await import("@/stores/uiStore");

    expect(rehydratedStore.getState().sidebarCollapsed).toBeNull();
  });
});
