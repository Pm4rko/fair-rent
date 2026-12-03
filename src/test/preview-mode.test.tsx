import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";

// The static preview has no server: account pages show a notice and nothing asks the server for a session.
vi.mock("@/lib/preview", async (orig) => ({ ...(await orig<typeof import("@/lib/preview")>()), IS_PREVIEW: true }));
const { useSession, getSession } = vi.hoisted(() => ({ useSession: vi.fn(), getSession: vi.fn() }));
vi.mock("@/lib/auth-client", () => ({ authClient: { useSession } }));
vi.mock("@/server/auth", () => ({ auth: { api: { getSession } } }));
vi.mock("@/server/community", () => ({ hasSharedThisYear: vi.fn(), MIN_GROUP: 10 }));
vi.mock("next/headers", () => ({ headers: vi.fn() }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push: vi.fn(), refresh: vi.fn() }), usePathname: () => "/" }));

const NOTE = /In der Vorschau nicht verfügbar – lokal mit npm run dev testen/;
const params = { searchParams: Promise.resolve({}) };

describe("preview mode", () => {
  it("sign-in and sign-up pages show the notice instead of a form", async () => {
    const { default: Anmelden } = await import("@/app/anmelden/page");
    const { default: Registrieren } = await import("@/app/registrieren/page");
    for (const Page of [Anmelden, Registrieren]) {
      const { unmount } = render(await Page(params));
      expect(screen.getByText(NOTE)).toBeInTheDocument();
      expect(screen.queryByLabelText("Passwort")).toBeNull();
      unmount();
    }
  });

  it("password pages show the notice", async () => {
    const { default: Vergessen } = await import("@/app/passwort-vergessen/page");
    const { default: Neu } = await import("@/app/passwort-neu/page");
    render(
      <>
        {Vergessen()}
        {await Neu(params)}
      </>,
    );
    expect(screen.getAllByText(NOTE)).toHaveLength(2);
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("Miete teilen shows the notice without asking the server for a session", async () => {
    const { default: MieteTeilen } = await import("@/app/miete-teilen/page");
    render(await MieteTeilen());
    expect(screen.getByText(NOTE)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "Konto erstellen" })).toBeNull();
    expect(getSession).not.toHaveBeenCalled();
  });

  it("the account button links to sign-in without a session request", async () => {
    const { AccountButton } = await import("@/components/account/AccountButton");
    render(<AccountButton />);
    expect(screen.getByRole("link", { name: "Anmelden" })).toHaveAttribute("href", "/anmelden");
    expect(useSession).not.toHaveBeenCalled();
  });
});
