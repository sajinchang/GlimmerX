import { useTranslation } from "react-i18next";
import {
  LayoutDashboard,
  ArrowLeftRight,
  PiggyBank,
  Target,
  BarChart3,
  Settings,
  Lock,
  Wallet,
  type LucideIcon,
} from "lucide-react";
import { lockSession } from "@/utils/session";
import { cn } from "@/lib/utils";
import { toast } from "sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { useSidebar } from "@/hooks/useSidebar";
import { SidebarItem } from "./SidebarItem";

export function Sidebar() {
  const { t } = useTranslation();
  const { collapsed } = useSidebar();

  const handleLock = async () => {
    if (!(await lockSession())) {
      toast.error(t("common.lockFailed"));
    }
  };

  const navItems: Array<{
    label: string;
    to: string;
    icon: LucideIcon;
    end?: boolean;
  }> = [
    {
      label: t("navigation.overview"),
      to: "/",
      icon: LayoutDashboard,
      end: true,
    },
    { label: t("navigation.accounts"), to: "/accounts", icon: Wallet },
    {
      label: t("navigation.transactions"),
      to: "/transactions",
      icon: ArrowLeftRight,
    },
    { label: t("navigation.categories"), to: "/categories", icon: PiggyBank },
    { label: t("navigation.budgets"), to: "/budgets", icon: BarChart3 },
    { label: t("navigation.savings"), to: "/savings", icon: Target },
    { label: t("navigation.reports"), to: "/reports", icon: BarChart3 },
  ];

  return (
    <TooltipProvider>
      <aside
        data-print="hide"
        data-collapsed={collapsed}
        aria-label={t("navigation.sidebar")}
        className={cn(
          "flex h-full min-h-0 shrink-0 flex-col overflow-hidden border-r bg-card",
          "transition-[width] duration-200 ease-out motion-reduce:transition-none",
          collapsed ? "w-16" : "w-52",
        )}
      >
        <nav
          id="app-navigation"
          aria-label={t("navigation.primary")}
          className="flex-1 space-y-0.5 p-1.5 pt-2"
        >
          {navItems.map((item) => (
            <SidebarItem
              key={item.to}
              collapsed={collapsed}
              label={item.label}
              icon={item.icon}
              to={item.to}
              end={item.end}
            />
          ))}
        </nav>

        <nav
          aria-label={t("navigation.secondary")}
          className="space-y-0.5 border-t p-1.5"
        >
          <SidebarItem
            collapsed={collapsed}
            label={t("navigation.settings")}
            icon={Settings}
            to="/settings"
          />
          <SidebarItem
            collapsed={collapsed}
            label={t("navigation.lockScreen")}
            icon={Lock}
            onClick={handleLock}
          />
          <SidebarItem
            collapsed={collapsed}
            label={t("navigation.switchLedger")}
            icon={Wallet}
            onClick={handleLock}
          />
        </nav>
      </aside>
    </TooltipProvider>
  );
}
