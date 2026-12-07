import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { FlowProvider, useFlow } from "./FlowProvider";
import { STORAGE_KEY } from "./flow";

const wrapper = FlowProvider;
afterEach(() => { vi.restoreAllMocks(); sessionStorage.clear(); });

describe("FlowProvider", () => {
  it("throws outside the provider", () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    expect(() => renderHook(() => useFlow())).toThrow(/FlowProvider/);
  });
  it("hydrates, persists after dispatch", () => {
    sessionStorage.setItem(STORAGE_KEY, "{bad");
    const { result } = renderHook(() => useFlow(), { wrapper });
    expect(result.current.ready).toBe(true);
    act(() => result.current.dispatch({ type: "begleitungPaid" }));
    expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY)!).challenge.begleitungPaid).toBe(true);
  });
  it("works in memory when sessionStorage throws", () => {
    vi.spyOn(window, "sessionStorage", "get").mockImplementation(() => { throw new Error("blocked"); });
    const { result } = renderHook(() => useFlow(), { wrapper });
    act(() => result.current.dispatch({ type: "reminderSet" }));
    expect(result.current.state.challenge.reminderSet).toBe(true);
  });
});
