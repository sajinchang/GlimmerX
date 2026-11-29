import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, fireEvent, screen, waitFor } from "@testing-library/react";
import { renderWithProviders } from "@/test-utils/render";

const { windowApi, unlisten, toast } = vi.hoisted(() => ({
  unlisten: vi.fn(),
  toast: { error: vi.fn() },
  windowApi: {
    minimize: vi.fn(),
    toggleMaximize: vi.fn(),
    close: vi.fn(),
    isMaximized: vi.fn(),
    onResized: vi.fn(),
  },
}));

vi.mock("@tauri-apps/api/window", () => ({
  getCurrentWindow: () => windowApi,
}));

vi.mock("sonner", () => ({
  toast,
  Toaster: () => null,
}));

import { WindowControls } from "@/components/layout/WindowControls";

function enableTauri() {
  Object.defineProperty(window, "__TAURI_INTERNALS__", {
    value: {},
    configurable: true,
  });
}

describe("WindowControls", () => {
  beforeEach(() => {
    for (const fn of Object.values(windowApi)) fn.mockReset();
    toast.error.mockReset();
    windowApi.minimize.mockResolvedValue(undefined);
    windowApi.toggleMaximize.mockResolvedValue(undefined);
    windowApi.close.mockResolvedValue(undefined);
    windowApi.isMaximized.mockResolvedValue(false);
    windowApi.onResized.mockResolvedValue(unlisten);
    unlisten.mockReset();
    enableTauri();
  });

  afterEach(() => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;
  });

  it("renders native window actions", async () => {
    renderWithProviders(<WindowControls />);

    expect(
      await screen.findByRole("button", { name: "最小化" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "最大化" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "关闭" })).toBeInTheDocument();
  });

  it("minimizes and closes the window", async () => {
    renderWithProviders(<WindowControls />);

    fireEvent.click(await screen.findByRole("button", { name: "最小化" }));
    fireEvent.click(screen.getByRole("button", { name: "关闭" }));

    expect(windowApi.minimize).toHaveBeenCalled();
    expect(windowApi.close).toHaveBeenCalled();
  });

  it("toggles maximize and switches to the restore action", async () => {
    windowApi.isMaximized
      .mockResolvedValueOnce(false)
      .mockResolvedValueOnce(true);
    renderWithProviders(<WindowControls />);

    fireEvent.click(await screen.findByRole("button", { name: "最大化" }));

    expect(windowApi.toggleMaximize).toHaveBeenCalled();
    expect(
      await screen.findByRole("button", { name: "还原" }),
    ).toBeInTheDocument();
  });

  it("reports a rejected native action", async () => {
    windowApi.minimize.mockRejectedValueOnce(new Error("minimize failed"));
    renderWithProviders(<WindowControls />);

    fireEvent.click(await screen.findByRole("button", { name: "最小化" }));

    await waitFor(() =>
      expect(toast.error).toHaveBeenCalledWith("窗口操作失败"),
    );
  });

  it("stops listening for resize events when unmounted", async () => {
    const { unmount } = renderWithProviders(<WindowControls />);

    await waitFor(() => expect(windowApi.onResized).toHaveBeenCalled());
    unmount();

    expect(unlisten).toHaveBeenCalledOnce();
  });

  it("ignores an older maximize-state response", async () => {
    let resolveFirst!: (value: boolean) => void;
    let resolveSecond!: (value: boolean) => void;
    windowApi.isMaximized
      .mockImplementationOnce(
        () =>
          new Promise<boolean>((resolve) => {
            resolveFirst = resolve;
          }),
      )
      .mockImplementationOnce(
        () =>
          new Promise<boolean>((resolve) => {
            resolveSecond = resolve;
          }),
      );
    renderWithProviders(<WindowControls />);

    await waitFor(() => expect(windowApi.onResized).toHaveBeenCalled());
    const onResized = windowApi.onResized.mock.calls[0]?.[0] as () => void;
    act(() => onResized());

    await act(async () => resolveSecond(true));
    expect(
      await screen.findByRole("button", { name: "还原" }),
    ).toBeInTheDocument();

    await act(async () => resolveFirst(false));
    expect(screen.getByRole("button", { name: "还原" })).toBeInTheDocument();
  });

  it("stays hidden in web previews", () => {
    delete (window as unknown as Record<string, unknown>).__TAURI_INTERNALS__;

    renderWithProviders(<WindowControls />);

    expect(screen.queryByRole("group", { name: "窗口控制" })).toBeNull();
  });
});
