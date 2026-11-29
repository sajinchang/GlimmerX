import { useState, useEffect } from "react";
import { useTranslation } from "react-i18next";
import { SlidersHorizontal, X } from "lucide-react";
import type { EnhancedTransactionFilter, AccountDto, Category } from "@/types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { DatePicker } from "@/components/ui/date-picker";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import { parseAmountToCents } from "@/utils/money";

interface TransactionFilterPanelProps {
  filter: EnhancedTransactionFilter;
  accounts: AccountDto[];
  categories: Category[];
  onClearFilter: () => void;
  onChange: (filter: Partial<EnhancedTransactionFilter>) => void;
}

const ALL_VALUE = "__all__";

export function TransactionFilterPanel({
  filter,
  accounts,
  categories,
  onClearFilter,
  onChange,
}: TransactionFilterPanelProps) {
  const { t } = useTranslation();

  const [minAmountDisplay, setMinAmountDisplay] = useState("");
  const [maxAmountDisplay, setMaxAmountDisplay] = useState("");
  const [amountOpen, setAmountOpen] = useState(false);

  const formatAmountDisplay = (cents: number | undefined) => {
    if (cents === undefined) return "";
    return (cents / 100).toFixed(2);
  };

  useEffect(() => {
    setMinAmountDisplay(formatAmountDisplay(filter.minAmount));
    setMaxAmountDisplay(formatAmountDisplay(filter.maxAmount));
  }, [filter.minAmount, filter.maxAmount]);

  const hasActiveFilters =
    filter.fromDate ||
    filter.toDate ||
    filter.minAmount !== undefined ||
    filter.maxAmount !== undefined ||
    filter.accountId ||
    filter.categoryId;
  const hasAmountFilter =
    filter.minAmount !== undefined || filter.maxAmount !== undefined;

  const handleFromDateChange = (date: string) => {
    onChange({ fromDate: date || undefined });
  };

  const handleToDateChange = (date: string) => {
    onChange({ toDate: date || undefined });
  };

  const normalizeAmount = (
    display: string,
    applied: number | undefined,
  ): number | undefined => {
    const value = display.trim();
    if (value === "") return undefined;
    const amount = parseAmountToCents(value);
    return amount !== null && amount >= 0 ? amount : applied;
  };

  const commitMinAmount = () => {
    const minAmount = normalizeAmount(minAmountDisplay, filter.minAmount);
    setMinAmountDisplay(formatAmountDisplay(minAmount));
    if (minAmount !== filter.minAmount) onChange({ minAmount });
  };

  const commitMaxAmount = () => {
    const maxAmount = normalizeAmount(maxAmountDisplay, filter.maxAmount);
    setMaxAmountDisplay(formatAmountDisplay(maxAmount));
    if (maxAmount !== filter.maxAmount) onChange({ maxAmount });
  };

  const commitAmountDrafts = () => {
    const minAmount = normalizeAmount(minAmountDisplay, filter.minAmount);
    const maxAmount = normalizeAmount(maxAmountDisplay, filter.maxAmount);
    const patch: Partial<EnhancedTransactionFilter> = {};
    if (minAmount !== filter.minAmount) patch.minAmount = minAmount;
    if (maxAmount !== filter.maxAmount) patch.maxAmount = maxAmount;
    setMinAmountDisplay(formatAmountDisplay(minAmount));
    setMaxAmountDisplay(formatAmountDisplay(maxAmount));
    if (Object.keys(patch).length > 0) onChange(patch);
  };

  const handleAmountOpenChange = (open: boolean) => {
    if (!open) commitAmountDrafts();
    setAmountOpen(open);
  };

  const handleAccountChange = (value: string) => {
    onChange({ accountId: value === ALL_VALUE ? undefined : value });
  };

  const handleCategoryChange = (value: string) => {
    onChange({ categoryId: value === ALL_VALUE ? undefined : value });
  };

  return (
    <div className="flex min-w-0 flex-wrap items-center gap-2">
      <div className="flex items-center gap-2">
        <Label className="hidden shrink-0 text-xs xl:inline">
          {t("transactions.filter.date")}
        </Label>
        <DatePicker
          value={filter.fromDate ?? ""}
          onChange={handleFromDateChange}
          placeholder={t("transactions.filter.from")}
          className="h-8 w-auto"
        />
        <span className="text-xs text-muted-foreground">~</span>
        <DatePicker
          value={filter.toDate ?? ""}
          onChange={handleToDateChange}
          placeholder={t("transactions.filter.to")}
          className="h-8 w-auto"
        />
      </div>

      <div className="flex items-center gap-2">
        <Label className="hidden shrink-0 text-xs xl:inline">
          {t("transactions.filter.account")}
        </Label>
        <Select
          value={filter.accountId ?? ALL_VALUE}
          onValueChange={handleAccountChange}
        >
          <SelectTrigger
            size="sm"
            className="h-8 w-[132px]"
            aria-label={t("transactions.filter.account")}
          >
            <SelectValue placeholder={t("transactions.filter.allAccounts")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>
              {t("transactions.filter.allAccounts")}
            </SelectItem>
            {accounts.map((account) => (
              <SelectItem key={account.id} value={account.id}>
                {account.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <div className="flex items-center gap-2">
        <Label className="hidden shrink-0 text-xs xl:inline">
          {t("transactions.filter.category")}
        </Label>
        <Select
          value={filter.categoryId ?? ALL_VALUE}
          onValueChange={handleCategoryChange}
        >
          <SelectTrigger
            size="sm"
            className="h-8 w-[132px]"
            aria-label={t("transactions.filter.category")}
          >
            <SelectValue placeholder={t("transactions.filter.allCategories")} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>
              {t("transactions.filter.allCategories")}
            </SelectItem>
            {categories.map((category) => (
              <SelectItem key={category.id} value={category.id}>
                {category.icon
                  ? `${category.icon} ${category.name}`
                  : category.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      <Popover open={amountOpen} onOpenChange={handleAmountOpenChange}>
        <PopoverTrigger asChild>
          <Button variant="outline" size="sm" className="h-8 gap-1.5">
            <SlidersHorizontal className="h-3.5 w-3.5" />
            {t("transactions.filter.more")}
            {hasAmountFilter && (
              <span
                className="size-1.5 rounded-full bg-signal"
                aria-hidden="true"
              />
            )}
          </Button>
        </PopoverTrigger>
        <PopoverContent
          align="end"
          className="w-64 p-3"
          aria-label={t("transactions.filter.amount")}
        >
          <div className="space-y-3">
            <Label className="text-xs">{t("transactions.filter.amount")}</Label>
            <div className="flex items-center gap-2">
              <Input
                type="number"
                step="any"
                min="0"
                placeholder={t("transactions.filter.min")}
                value={minAmountDisplay}
                onChange={(event) => setMinAmountDisplay(event.target.value)}
                onBlur={commitMinAmount}
                aria-label={t("transactions.filter.min")}
                className="h-8 min-w-0 flex-1 font-mono"
              />
              <span className="text-xs text-muted-foreground">~</span>
              <Input
                type="number"
                step="any"
                min="0"
                placeholder={t("transactions.filter.max")}
                value={maxAmountDisplay}
                onChange={(event) => setMaxAmountDisplay(event.target.value)}
                onBlur={commitMaxAmount}
                aria-label={t("transactions.filter.max")}
                className="h-8 min-w-0 flex-1 font-mono"
              />
            </div>
          </div>
        </PopoverContent>
      </Popover>

      {hasActiveFilters && (
        <Button variant="ghost" size="sm" onClick={onClearFilter}>
          <X className="h-3 w-3 mr-1" />
          {t("common.clearFilter")}
        </Button>
      )}
    </div>
  );
}
