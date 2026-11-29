import { matchPath, NavLink, useLocation } from "react-router-dom";
import type { LucideIcon } from "lucide-react";
import { cn } from "@/lib/utils";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";

interface SidebarItemProps {
  collapsed: boolean;
  label: string;
  icon: LucideIcon;
  to?: string;
  end?: boolean;
  onClick?: () => void;
}

function sidebarItemClass(active: boolean) {
  return cn(
    "flex h-9 w-full items-center border-l-2 text-sm transition-colors",
    "focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset",
    "gap-2 px-2",
    active
      ? "border-signal bg-signal/10 font-medium text-signal"
      : "border-transparent text-muted-foreground hover:bg-accent hover:text-accent-foreground",
  );
}

export function SidebarItem({
  collapsed,
  label,
  icon: Icon,
  to,
  end,
  onClick,
}: SidebarItemProps) {
  const content = (
    <>
      <Icon className="size-4 shrink-0" strokeWidth={1.75} />
      <span className={collapsed ? "sr-only" : "truncate"}>{label}</span>
    </>
  );

  const location = useLocation();
  const active = to
    ? Boolean(matchPath({ path: to, end: end ?? false }, location.pathname))
    : false;

  const control = to ? (
    <NavLink
      to={to}
      end={end}
      aria-label={label}
      className={sidebarItemClass(active)}
    >
      {content}
    </NavLink>
  ) : (
    <button
      type="button"
      aria-label={label}
      className={sidebarItemClass(false)}
      onClick={onClick}
    >
      {content}
    </button>
  );

  return (
    <Tooltip>
      <TooltipTrigger asChild>{control}</TooltipTrigger>
      {collapsed && <TooltipContent side="right">{label}</TooltipContent>}
    </Tooltip>
  );
}
