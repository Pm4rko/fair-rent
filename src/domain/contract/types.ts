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
  /** Ready-to-send letter for this clause; the «Musterbrief» button only appears when set. */
  letter?: string;
};
