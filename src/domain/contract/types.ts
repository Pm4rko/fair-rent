export type ClauseStatus = "ok" | "pruefen" | "auffaellig";

export type Clause = {
  id: string;
  paragraph: string;
  title: string;
  text: string;
  status: ClauseStatus;
  explanation?: string;
  law?: { article: string; text: string };
  action?: string;
  /** Plain-language heading for the detail view; falls back to `title`. */
  headline?: string;
  /** This clause's point in the letter to the landlord where code knows more than the AI (deposit amounts);
   *  otherwise the point is built from quote and article (see `letter.ts`). */
  letterPoint?: string;
};
