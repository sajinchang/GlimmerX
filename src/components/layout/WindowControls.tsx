import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useTranslation } from "react-i18next";
import { getCurrentWindow } from "@tauri-apps/api/window";
import { Copy, Minus, Square, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

const CONTROL_CLASS =
  "inline-flex size-11 items-center justify-center text-muted-foreground transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset";

export function WindowControls() {
  const { t } = useTranslation();
  const available = "__TAURI_INTERNALS__" in window;
  const appWindow = useMemo(
    () => (available ? getCurrentWindow() : null),
    [available],
  );
  const [maximized, setMaximized] = useState(false);
  const syncRequestRef = useRef(0);

  const reportFailure = useCallback(() => {
    toast.error(t("window.actionFailed"));
  }, [t]);

  const syncMaximized = useCallback(async () => {
    if (!appWindow) return;
    const requestId = ++syncRequestRef.current;
    try {
      const value = await appWindow.isMaximized();
      if (requestId === syncRequestRef.current) setMaximized(value);
    } catch {
      if (requestId === syncRequestRef.current) reportFailure();
    }
  }, [appWindow, reportFailure]);

  useEffect(() => {
    if (!appWindow) return;
    let active = true;
    let unlisten: (() => void) | undefined;

    void syncMaximized();
    void appWindow
      .onResized(() => void syncMaximized())
      .then((stop) => {
        if (active) {
          unlisten = stop;
        } else {
          stop();
        }
      })
      .catch(() => {
        if (active) reportFailure();
      });

    return () => {
      active = false;
      syncRequestRef.current += 1;
      unlisten?.();
    };
  }, [appWindow, reportFailure, syncMaximized]);

  if (!appWindow) return null;

  const minimize = () => {
    void appWindow.minimize().catch(reportFailure);
  };
  const toggleMaximize = async () => {
    try {
      await appWindow.toggleMaximize();
      await syncMaximized();
    } catch {
      reportFailure();
    }
  };
  const close = () => {
    void appWindow.close().catch(reportFailure);
  };

  return (
    <div
      role="group"
      aria-label={t("window.controls")}
      data-tauri-drag-region="false"
      className="flex h-full shrink-0 [-webkit-app-region:no-drag]"
    >
      <button
        type="button"
        className={CONTROL_CLASS}
        aria-label={t("window.minimize")}
        title={t("window.minimize")}
        onClick={minimize}
      >
        <Minus className="size-4" />
      </button>
      <button
        type="button"
        className={CONTROL_CLASS}
        aria-label={t(maximized ? "window.restore" : "window.maximize")}
        title={t(maximized ? "window.restore" : "window.maximize")}
        onClick={() => void toggleMaximize()}
      >
        {maximized ? (
          <Copy className="size-3.5" />
        ) : (
          <Square className="size-3.5" />
        )}
      </button>
      <button
        type="button"
        className={cn(CONTROL_CLASS, "hover:bg-destructive hover:text-white")}
        aria-label={t("window.close")}
        title={t("window.close")}
        onClick={close}
      >
        <X className="size-4" />
      </button>
    </div>
  );
}
