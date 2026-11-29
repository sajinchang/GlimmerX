import { useCallback, useSyncExternalStore } from "react";
import { useUiStore } from "@/stores/uiStore";

const NARROW_SIDEBAR_QUERY = "(max-width: 899px)";

function subscribeToWidth(callback: () => void) {
  const mediaQuery = window.matchMedia(NARROW_SIDEBAR_QUERY);
  mediaQuery.addEventListener("change", callback);
  return () => mediaQuery.removeEventListener("change", callback);
}

function getNarrowSnapshot() {
  return window.matchMedia(NARROW_SIDEBAR_QUERY).matches;
}

function getNarrowServerSnapshot() {
  return false;
}

export function useSidebar() {
  const preference = useUiStore((state) => state.sidebarCollapsed);
  const setCollapsed = useUiStore((state) => state.setSidebarCollapsed);
  const narrow = useSyncExternalStore(
    subscribeToWidth,
    getNarrowSnapshot,
    getNarrowServerSnapshot,
  );
  const collapsed = preference ?? narrow;
  const toggle = useCallback(
    () => setCollapsed(!collapsed),
    [collapsed, setCollapsed],
  );

  return { collapsed, toggle };
}
