import { useRef, useEffect, memo, useCallback } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useTranslation } from "react-i18next";
import { Loader2 } from "lucide-react";
import { TransactionCard } from "./TransactionCard";
import { formatDateLong } from "@/utils/date";
import type { VirtualListItem } from "@/utils/virtualList";

interface VirtualTransactionListProps {
  items: VirtualListItem[];
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  onScrollTop?: () => void;
}

const LIST_GRID =
  "grid grid-cols-[minmax(0,1fr)_120px] gap-4 md:grid-cols-[minmax(0,1fr)_minmax(140px,0.45fr)_140px]";

export const VirtualTransactionList = memo(function VirtualTransactionList({
  items,
  hasNextPage,
  isFetchingNextPage,
  fetchNextPage,
}: VirtualTransactionListProps) {
  const { t } = useTranslation();
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  const estimateSize = useCallback(
    (index: number) => {
      const item = items[index];
      if (!item) return 52;
      return item.type === "date-header" ? 44 : 52;
    },
    [items],
  );

  const virtualizer = useVirtualizer({
    count: items.length,
    getScrollElement: () => scrollContainerRef.current,
    estimateSize,
    overscan: 10,
  });

  const sentinelRef = useRef<HTMLDivElement>(null);
  const observerCallbackRef = useRef(fetchNextPage);
  observerCallbackRef.current = fetchNextPage;

  useEffect(() => {
    if (!hasNextPage || isFetchingNextPage) return;

    const observer = new IntersectionObserver(
      (entries) => {
        const [entry] = entries;
        if (entry?.isIntersecting) {
          observerCallbackRef.current();
        }
      },
      {
        root: scrollContainerRef.current,
        threshold: 0.1,
        rootMargin: "200px",
      },
    );

    if (sentinelRef.current) {
      observer.observe(sentinelRef.current);
    }

    return () => observer.disconnect();
  }, [hasNextPage, isFetchingNextPage]);

  const virtualItems = virtualizer.getVirtualItems();

  return (
    <>
      <div className="shrink-0 border-b border-border px-6 py-2">
        <div className={`${LIST_GRID} px-3 text-xs text-muted-foreground`}>
          <span>{t("transactions.description")}</span>
          <span className="hidden md:block">
            {t("transactions.accountPath")}
          </span>
          <span className="text-right">{t("transactions.amount")}</span>
        </div>
      </div>

      <div
        ref={scrollContainerRef}
        className="min-h-0 flex-1 overflow-y-auto px-6 py-2"
        style={{ contain: "strict" }}
      >
        <div
          style={{
            height: `${virtualizer.getTotalSize()}px`,
            width: "100%",
            position: "relative",
          }}
        >
          {virtualItems.map((virtualItem) => {
            const item = items[virtualItem.index];
            if (!item) return null;

            return (
              <div
                key={virtualItem.key}
                style={{
                  position: "absolute",
                  top: 0,
                  left: 0,
                  width: "100%",
                  height: `${virtualItem.size}px`,
                  transform: `translateY(${virtualItem.start}px)`,
                }}
              >
                {item.type === "date-header" ? (
                  <DateHeader date={item.date} />
                ) : (
                  <TransactionCard transaction={item.data} />
                )}
              </div>
            );
          })}
        </div>

        {hasNextPage && items.length > 0 && (
          <div ref={sentinelRef} className="h-4" />
        )}

        {isFetchingNextPage && (
          <div className="flex items-center justify-center py-4">
            <Loader2 className="h-4 w-4 animate-spin mr-2" />
            <span className="text-sm text-muted-foreground">
              {t("common.loadingMore")}
            </span>
          </div>
        )}
      </div>
    </>
  );
});

const DateHeader = memo(function DateHeader({ date }: { date: string }) {
  return (
    <div className="flex h-11 items-center px-3">
      <span className="text-sm font-medium text-muted-foreground">
        {formatDateLong(date)}
      </span>
    </div>
  );
});
