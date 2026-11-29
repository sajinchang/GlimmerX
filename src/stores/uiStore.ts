import { create } from "zustand";

const SIDEBAR_COLLAPSED_KEY = "glimmerx:sidebar-collapsed";

function readSidebarPreference(): boolean | null {
  const saved = localStorage.getItem(SIDEBAR_COLLAPSED_KEY);
  if (saved === "true") return true;
  if (saved === "false") return false;
  return null;
}

interface UiState {
  quickAddOpen: boolean;
  sidebarCollapsed: boolean | null;
  closeQuickAdd: () => void;
  setQuickAddOpen: (open: boolean) => void;
  setSidebarCollapsed: (collapsed: boolean) => void;
}

export const useUiStore = create<UiState>((set) => ({
  quickAddOpen: false,
  sidebarCollapsed: readSidebarPreference(),
  closeQuickAdd: () => set({ quickAddOpen: false }),
  setQuickAddOpen: (open: boolean) => set({ quickAddOpen: open }),
  setSidebarCollapsed: (collapsed: boolean) => {
    localStorage.setItem(SIDEBAR_COLLAPSED_KEY, String(collapsed));
    set({ sidebarCollapsed: collapsed });
  },
}));
