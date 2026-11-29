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
};
