import type { TransactionListItem, TransactionDateGroup } from "@/types";

export type VirtualListItem =
  | { type: "date-header"; date: string }
  | { type: "transaction"; data: TransactionListItem; date: string };

export function flattenToVirtualItems(
  groups: Array<Pick<TransactionDateGroup, "date" | "items">>,
): VirtualListItem[] {
  const items: VirtualListItem[] = [];

  for (const group of groups) {
    items.push({ type: "date-header", date: group.date });

    for (const tx of group.items) {
      items.push({ type: "transaction", data: tx, date: group.date });
    }
  }

  return items;
}
