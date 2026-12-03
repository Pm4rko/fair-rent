import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, fireEvent } from "@testing-library/react";
import { safeRedirect } from "@/lib/redirect";

const { signInEmail, signUpEmail, push } = vi.hoisted(() => ({ signInEmail: vi.fn(), signUpEmail: vi.fn(), push: vi.fn() }));
vi.mock("@/lib/auth-client", () => ({ authClient: { signIn: { email: signInEmail }, signUp: { email: signUpEmail } } }));
vi.mock("next/navigation", () => ({ useRouter: () => ({ push, refresh: vi.fn() }) }));

const { AuthForm } = await import("./AuthForm");

beforeEach(() => {
  signInEmail.mockReset();
  signUpEmail.mockReset();
  push.mockReset();
});

function fill(email: string, password: string) {
  fireEvent.change(screen.getByLabelText("E-Mail"), { target: { value: email } });
  fireEvent.change(screen.getByLabelText("Passwort"), { target: { value: password } });
}

describe("AuthForm", () => {
  it("shows one generic message when sign-in fails", async () => {
    signInEmail.mockResolvedValue({ error: { status: 401, code: "INVALID_EMAIL_OR_PASSWORD" } });
    render(<AuthForm mode="anmelden" redirectTo="/konto" />);
    fill("a@example.test", "falsches-passwort");
    fireEvent.click(screen.getByRole("button", { name: "Anmelden" }));
    expect(await screen.findByText("E-Mail oder Passwort stimmt nicht.")).toBeInTheDocument();
    expect(push).not.toHaveBeenCalled();
  });

  it("does not reveal that an email already has an account", async () => {
    signUpEmail.mockResolvedValue({ error: { status: 422, code: "USER_ALREADY_EXISTS" } });
    render(<AuthForm mode="registrieren" redirectTo="/konto" />);
    fill("a@example.test", "langes-passwort-1");
    fireEvent.click(screen.getByRole("button", { name: "Konto erstellen" }));
    const msg = await screen.findByRole("alert");
    expect(msg.textContent).not.toMatch(/existiert|bereits registriert|schon registriert/i);
  });

  it("checks the password length before sending", async () => {
    render(<AuthForm mode="registrieren" redirectTo="/konto" />);
    fill("a@example.test", "kurz");
    fireEvent.click(screen.getByRole("button", { name: "Konto erstellen" }));
    expect(await screen.findByText("Mindestens 10 Zeichen.")).toBeInTheDocument();
    expect(signUpEmail).not.toHaveBeenCalled();
  });

  it("goes to the requested page after signing in", async () => {
    signInEmail.mockResolvedValue({ data: { user: { id: "1" } } });
    render(<AuthForm mode="anmelden" redirectTo="/vergleich/ergebnis" />);
    fill("a@example.test", "langes-passwort-1");
    fireEvent.click(screen.getByRole("button", { name: "Anmelden" }));
    await vi.waitFor(() => expect(push).toHaveBeenCalledWith("/vergleich/ergebnis"));
  });
});

describe("safeRedirect", () => {
  it("keeps paths on this site", () => expect(safeRedirect("/vergleich/ergebnis")).toBe("/vergleich/ergebnis"));
  it("rejects other sites and tricks", () => {
    for (const bad of ["https://evil.example", "//evil.example", "/\\evil.example", "javascript:alert(1)", "", null])
      expect(safeRedirect(bad)).toBe("/konto");
  });
  it("rejects control characters and backslashes that browsers strip or turn into slashes", () => {
    for (const bad of ["/\t/evil.example", "/\n/evil.example", "/\r/evil.example", "/x\\..\\/evil.example", "/%09/evil.example".replace("%09", "\u0009")])
      expect(new URL(safeRedirect(bad), "https://fairrent.ch").origin).toBe("https://fairrent.ch");
  });
  it("keeps query and hash of a path on this site", () => expect(safeRedirect("/miete-teilen?x=1#f")).toBe("/miete-teilen?x=1#f"));
});
