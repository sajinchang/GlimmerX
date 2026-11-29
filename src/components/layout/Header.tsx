import { useTranslation } from "react-i18next";
import { useLocation } from "react-router-dom";
import { PanelLeftClose, PanelLeftOpen, Plus, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { useHeaderActions } from "@/contexts/HeaderContext";
import { useSidebar } from "@/hooks/useSidebar";
import { cn } from "@/lib/utils";
import { WindowControls } from "./WindowControls";

interface HeaderProps {
  onQuickAdd?: () => void;
  onAiInput?: () => void;
}

export function Header({ onQuickAdd, onAiInput }: HeaderProps) {
  const { t } = useTranslation();
  const location = useLocation();
  const { actions } = useHeaderActions();
  const { collapsed, toggle } = useSidebar();
  const toggleLabel = collapsed
    ? t("navigation.expandSidebar")
    : t("navigation.collapseSidebar");

  const routeTitles: Record<string, string> = {
    "/": t("navigation.overview"),
    "/accounts": t("navigation.accounts"),
    "/transactions": t("navigation.transactions"),
    "/categories": t("navigation.categories"),
    "/budgets": t("navigation.budgets"),
    "/savings": t("navigation.savings"),
    "/reports": t("navigation.reports"),
    "/settings": t("navigation.settings"),
  };

  const title = routeTitles[location.pathname] ?? "GlimmerX";

  return (
    <TooltipProvider>
      <header
        data-print="hide"
        data-tauri-drag-region
        className="relative flex h-11 shrink-0 select-none border-b bg-card [-webkit-app-region:drag]"
      >
        <div
          data-tauri-drag-region
          className={cn(
            "relative z-10 flex h-full shrink-0 items-center overflow-hidden border-r bg-card",
            "transition-[width] duration-200 ease-out motion-reduce:transition-none",
            collapsed ? "w-16 justify-start px-2" : "w-52 justify-between px-3",
          )}
        >
          <span
            className={cn(
              "truncate text-sm font-medium tracking-[0.02em] pointer-events-none",
              collapsed && "sr-only",
            )}
          >
            {t("common.appName")}
          </span>
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size={collapsed ? "icon" : "icon-sm"}
                aria-label={toggleLabel}
                aria-expanded={!collapsed}
                aria-controls="app-navigation"
                onClick={toggle}
              >
                {collapsed ? (
                  <PanelLeftOpen className="size-4" />
                ) : (
                  <PanelLeftClose className="size-4" />
                )}
              </Button>
            </TooltipTrigger>
            <TooltipContent side="right">{toggleLabel}</TooltipContent>
          </Tooltip>
        </div>

        <div
          data-tauri-drag-region
          className="flex min-w-0 flex-1 items-center self-stretch px-3"
        >
          <h1 data-tauri-drag-region className="truncate text-sm font-medium">
            {title}
          </h1>
        </div>

        <div
          className="relative z-10 ml-auto flex h-full min-w-0 max-w-[65%] shrink-0 items-center overflow-x-auto px-2 [-webkit-app-region:no-drag]"
          data-tauri-drag-region="false"
        >
          <div className="ml-auto flex min-w-max shrink-0 items-center gap-2">
            {actions}
            {onAiInput && (
              <Button
                variant="outline"
                size="sm"
                onClick={onAiInput}
                className="gap-1"
                title="Ctrl+Shift+I"
              >
                <Sparkles className="size-3.5" strokeWidth={1.75} />
                {t("ai.title")}
              </Button>
            )}
            {onQuickAdd && (
              <Button
                variant="default"
                size="sm"
                onClick={onQuickAdd}
                className="gap-1"
              >
                <Plus className="size-3.5" strokeWidth={1.75} />
                {t("quickAdd.title")}
              </Button>
            )}
          </div>
        </div>

        <WindowControls />
      </header>
    </TooltipProvider>
  );
}
