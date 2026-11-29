import { useCallback, useEffect, useState } from "react";
import { Outlet } from "react-router-dom";
import { Sidebar } from "./Sidebar";
import { Header } from "./Header";
import { QuickAddDialog } from "@/components/transactions/QuickAddDialog";
import { AiInputDialog } from "@/components/transactions/AiInputDialog";
import { HeaderProvider } from "@/contexts/HeaderContext";
import { useUiStore } from "@/stores/uiStore";
import { useSidebar } from "@/hooks/useSidebar";

export function AppShell() {
  const quickAddOpen = useUiStore((state) => state.quickAddOpen);
  const setQuickAddOpen = useUiStore((state) => state.setQuickAddOpen);
  const { toggle: toggleSidebar } = useSidebar();
  const [aiInputOpen, setAiInputOpen] = useState(false);

  const openAiInput = useCallback(() => setAiInputOpen(true), []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.repeat) return;
      const key = e.key.toLowerCase();
      if ((e.ctrlKey || e.metaKey) && !e.altKey && !e.shiftKey && key === "b") {
        e.preventDefault();
        toggleSidebar();
      }
      if ((e.ctrlKey || e.metaKey) && e.shiftKey && key === "i") {
        e.preventDefault();
        openAiInput();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [openAiInput, toggleSidebar]);

  return (
    <HeaderProvider>
      <div
        data-print="shell"
        className="flex h-screen w-full flex-col overflow-hidden bg-card"
      >
        <Header
          onQuickAdd={() => setQuickAddOpen(true)}
          onAiInput={() => setAiInputOpen(true)}
        />
        <div className="flex min-h-0 flex-1">
          <Sidebar />
          <div
            data-print="pane"
            className="flex min-w-0 flex-1 flex-col overflow-hidden"
          >
            <main
              data-print="page"
              className="flex-1 overflow-auto bg-card p-3"
            >
              <Outlet />
            </main>
          </div>
        </div>
        <QuickAddDialog open={quickAddOpen} onOpenChange={setQuickAddOpen} />
        <AiInputDialog open={aiInputOpen} onOpenChange={setAiInputOpen} />
      </div>
    </HeaderProvider>
  );
}
