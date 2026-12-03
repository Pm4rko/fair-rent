import { it, expect, vi } from "vitest";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { FlowProvider } from "@/state/FlowProvider";
import { initialFlowState, STORAGE_KEY, type FlowState } from "@/state/flow";

vi.mock("@/lib/auth-client", () => ({ authClient: { signOut: vi.fn(async () => ({})) } }));
vi.mock("@/app/konto/actions", () => ({ deleteAccountAction: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }) }));
const { SignOutButton } = await import("./AccountActions");
const { OWNER_KEY } = await import("./AccountSync");

it("signing out empties this tab's progress, so the next person does not see it", async () => {
  const flow: FlowState = { ...initialFlowState, rent: { rooms: 2, netRent: 1500, handover: null, canton: "ZH", plz: "8004", place: "Zürich" } };
  sessionStorage.setItem(STORAGE_KEY, JSON.stringify(flow));
  sessionStorage.setItem(OWNER_KEY, "user-a");
  render(<FlowProvider><SignOutButton /></FlowProvider>);
  fireEvent.click(await screen.findByRole("button", { name: /Abmelden/ }));
  await waitFor(() => expect(JSON.parse(sessionStorage.getItem(STORAGE_KEY)!).rent).toBeNull());
  expect(sessionStorage.getItem(OWNER_KEY)).toBeNull();
});
