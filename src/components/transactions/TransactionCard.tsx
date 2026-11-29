import { useState, memo } from "react";
import { useNavigate } from "react-router-dom";
import { useTranslation } from "react-i18next";
import { Pencil, Trash2 } from "lucide-react";
import type { TransactionListItem as TransactionListItemType } from "@/types";
import { formatAmount, formatAmountWithSign } from "@/utils/format";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface TransactionCardProps {
  transaction: TransactionListItemType;
  onEdit?: (transaction: TransactionListItemType) => void;
  onDelete?: (transaction: TransactionListItemType) => void;
}

export const TransactionCard = memo(function TransactionCard({
  transaction,
  onEdit,
  onDelete,
}: TransactionCardProps) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [showActions, setShowActions] = useState(false);

  const categoryLabel = (() => {
    const names = transaction.categoryNames;
    if (names.length === 0) return null;
    const joined = names.join(t("common.listSeparator"));
    if (names.length <= 2) return joined;
    return `${names.slice(0, 2).join(t("common.listSeparator"))} ${t(
      "transactions.splitMore",
      { remaining: names.length - 2 },
    )}`;
  })();

  const categoryDisplay =
    categoryLabel && transaction.categoryIcon
      ? `${transaction.categoryIcon} ${categoryLabel}`
      : categoryLabel;

  const accountPath = (() => {
    const outgoing = transaction.postingsSummary
      .filter((posting) => posting.amount < 0)
      .map((posting) => posting.accountName)
      .join(t("common.listSeparator"));
    const incoming = transaction.postingsSummary
      .filter((posting) => posting.amount >= 0)
      .map((posting) => posting.accountName)
      .join(t("common.listSeparator"));
    return [outgoing, incoming].filter(Boolean).join(" → ");
  })();

  const description =
    transaction.description || t("transactions.noDescription");
  const amount =
    transaction.flowAmount === 0
      ? formatAmount(transaction.displayAmount)
      : formatAmountWithSign(transaction.flowAmount);
  const amountColor =
    transaction.flowAmount > 0
      ? "text-income"
      : transaction.flowAmount < 0
        ? "text-expense"
        : "text-muted-foreground";

  const openTransaction = () => navigate(`/transactions/${transaction.id}`);

  return (
    <div
      role="link"
      tabIndex={0}
      aria-label={`${description}, ${amount}`}
      className={cn(
        "grid grid-cols-[minmax(0,1fr)_120px] items-center gap-4 border-b border-border/50 px-3 py-2.5",
        "cursor-pointer transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring focus-visible:ring-inset",
        "md:grid-cols-[minmax(0,1fr)_minmax(140px,0.45fr)_140px]",
      )}
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
      onFocus={() => setShowActions(true)}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) {
          setShowActions(false);
        }
      }}
      onClick={openTransaction}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          openTransaction();
        }
      }}
    >
      <div className="min-w-0">
        <div className="flex min-w-0 items-center gap-2">
          <span
            className="min-w-0 flex-1 truncate text-sm font-medium"
            title={transaction.description}
          >
            {description}
          </span>
          {categoryDisplay && (
            <span
              className="max-w-[45%] shrink truncate text-xs text-muted-foreground"
              title={categoryDisplay}
            >
              · {categoryDisplay}
            </span>
          )}
        </div>
      </div>

      <span
        className="hidden min-w-0 truncate text-xs text-muted-foreground md:block"
        title={accountPath}
      >
        {accountPath || "—"}
      </span>

      <div className="flex items-center justify-end gap-2">
        <span className={cn("text-sm font-mono font-medium", amountColor)}>
          {amount}
        </span>

        {showActions && (onEdit || onDelete) && (
          <div className="flex gap-1">
            {onEdit && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={t("common.edit")}
                onClick={(event) => {
                  event.stopPropagation();
                  onEdit(transaction);
                }}
              >
                <Pencil className="h-3.5 w-3.5" />
              </Button>
            )}
            {onDelete && (
              <Button
                variant="ghost"
                size="sm"
                aria-label={t("common.delete")}
                onClick={(event) => {
                  event.stopPropagation();
                  onDelete(transaction);
                }}
              >
                <Trash2 className="h-3.5 w-3.5" />
              </Button>
            )}
          </div>
        )}
      </div>
    </div>
  );
});
