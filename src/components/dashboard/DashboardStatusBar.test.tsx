import { describe, expect, it, vi } from "vitest";
import { screen } from "@testing-library/react";
import { DashboardStatusBar } from "@/components/dashboard/DashboardStatusBar";
import { renderWithProviders } from "@/test-utils/render";

vi.mock("@/hooks/useDashboardSummary", () => ({
  useDashboardSummary: () => ({
    data: {
      month_income: 1_000_000,
      month_expense: 206_726,
      net_worth: 20_334_297,
      total_assets: 23_684_297,
      total_liabilities: -3_350_000,
    },
    isLoading: false,
    error: null,
  }),
}));

vi.mock("@/components/dashboard/ActivityCalendar", () => ({
  ActivityCalendar: () => null,
}));

describe("DashboardStatusBar", () => {
  it("renders every summary metric as label followed by amount", () => {
    renderWithProviders(<DashboardStatusBar />);

    expect(screen.getByText("本月结余")).toHaveTextContent(
      /^本月结余 \+¥7,932\.74$/,
    );
    expect(screen.getByText("资产")).toHaveTextContent(/^资产 ¥236,842\.97$/);
    expect(screen.getByText("负债")).toHaveTextContent(/^负债 -¥33,500\.00$/);
  });
});
