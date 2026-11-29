import type { ReactNode } from "react";
import { WindowControls } from "./WindowControls";

interface WindowTitlebarProps {
  actions?: ReactNode;
}

export function WindowTitlebar({ actions }: WindowTitlebarProps) {
  return (
    <header
      data-print="hide"
      data-tauri-drag-region
      className="relative flex h-11 shrink-0 select-none border-b bg-card [-webkit-app-region:drag]"
    >
      <div data-tauri-drag-region className="min-w-0 flex-1" />
      {actions && (
        <div
          data-tauri-drag-region="false"
          className="relative z-10 flex h-full shrink-0 items-center px-2 [-webkit-app-region:no-drag]"
        >
          {actions}
        </div>
      )}
      <WindowControls />
    </header>
  );
}
