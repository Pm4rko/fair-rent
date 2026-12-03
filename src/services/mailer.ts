import type { Mailer, MailMessage } from "./types";

/**
 * Test mode: sends nothing and never shows a link on screen (anyone could request a reset for someone else's address).
 * In development the message goes to the server log so the team can follow a reset by hand.
 */
export class DemoMailer implements Mailer {
  readonly isSimulated = true;
  async send(m: MailMessage): Promise<void> {
    if (process.env.NODE_ENV === "development") console.info(`[DemoMailer] to ${m.to}: ${m.subject}${m.link ? ` – ${m.link}` : ""}`);
  }
}
