import { describe, it, expect, vi, afterEach } from "vitest";
import { cleanup, render, waitFor } from "@testing-library/react";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY, type FlowState } from "@/state/flow";

const { who, saveFlowSnapshot, loadFlowSnapshot } = vi.hoisted(() => ({
  who: { userId: null as string | null },
  saveFlowSnapshot: vi.fn(async () => ({ ok: true })),
  loadFlowSnapshot: vi.fn(async (): Promise<FlowState | null> => null),
}));
vi.mock("@/lib/use-signed-in", () => ({ useSignedIn: () => ({ signedIn: !!who.userId, userId: who.userId, pending: false }) }));
vi.mock("@/app/konto/actions", () => ({ saveFlowSnapshot, loadFlowSnapshot }));

const { AccountSync, OWNER_KEY } = await import("./AccountSync");
const flowOfA: FlowState = { ...initialFlowState, rent: { rooms: 2, netRent: 1500, handover: null, canton: "ZH", plz: "8004", place: "Zürich" } };
const stored = (): FlowState => JSON.parse(sessionStorage.getItem(STORAGE_KEY)!);
const mount = () => render(<FlowProvider><AccountSync /></FlowProvider>);

afterEach(() => {
  cleanup();
  sessionStorage.clear();
  saveFlowSnapshot.mockClear();
  loadFlowSnapshot.mockReset().mockResolvedValue(null);
});

describe("AccountSync", () => {
  it("never saves another account's progress into the account that signs in next in the same tab", async () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(flowOfA));
    sessionStorage.setItem(OWNER_KEY, "user-a");
    who.userId = "user-b";
    mount();
    await waitFor(() => expect(sessionStorage.getItem(OWNER_KEY)).toBe("user-b"));
    expect(stored().rent).toBeNull();
    await new Promise((r) => setTimeout(r, 900));
    for (const [json] of saveFlowSnapshot.mock.calls as unknown as [string][]) expect(JSON.parse(json).rent).toBeNull();
  });

  it("restores the account's own progress instead of the previous person's", async () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(flowOfA));
    sessionStorage.setItem(OWNER_KEY, "user-a");
    const flowOfB: FlowState = { ...initialFlowState, rent: { ...flowOfA.rent!, netRent: 2400, canton: "BE" } };
    loadFlowSnapshot.mockResolvedValue(flowOfB);
    who.userId = "user-b";
    mount();
    await waitFor(() => expect(stored().rent?.netRent).toBe(2400));
  });

  it("keeps and saves progress made before signing in", async () => {
    sessionStorage.setItem(STORAGE_KEY, JSON.stringify(flowOfA));
    who.userId = "user-a";
    mount();
    await waitFor(() => expect(saveFlowSnapshot).toHaveBeenCalled(), { timeout: 2000 });
    expect(JSON.parse((saveFlowSnapshot.mock.calls[0] as unknown as [string])[0]).rent.netRent).toBe(1500);
  });
});
