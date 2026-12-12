/**
 * Calibration for the model, in both directions. `basis` says where each verdict comes from:
 * «Gesetzestext» = follows from the quoted article's wording; «Team» = from the team's list of typical clauses.
 * shortcut: the «Team» verdicts still need a source (e.g. Mieterverband); add more examples only with a source.
 */
export const EXAMPLES: { clause: string; article: string | null; vergleich: string; fehlendeTatsache: string | null; basis: "Gesetzestext" | "Team" }[] = [
  { clause: "Der Mieter leistet ein Depot von vier Monatsmieten.", article: "Art. 257e Abs. 2 OR", vergleich: "schlechter", fehlendeTatsache: null, basis: "Gesetzestext" },
  { clause: "Beim Auszug bezahlt der Mieter pauschal CHF 500 für die Instandstellung, unabhängig vom Zustand der Wohnung.", article: "Art. 267 Abs. 2 OR", vergleich: "schlechter", fehlendeTatsache: null, basis: "Team" },
  { clause: "Die Untervermietung ist in jedem Fall verboten.", article: "Art. 262 Abs. 2 OR", vergleich: "schlechter", fehlendeTatsache: null, basis: "Team" },
  { clause: "Mietzinserhöhungen teilt die Vermieterin per E-Mail mit.", article: "Art. 269d OR", vergleich: "schlechter", fehlendeTatsache: null, basis: "Team" },
  { clause: "Die Kündigungsfrist beträgt für beide Parteien einen Monat.", article: "Art. 266c OR", vergleich: "schlechter", fehlendeTatsache: null, basis: "Gesetzestext" },
  { clause: "Der Mieter verzichtet darauf, Forderungen mit dem Mietzins zu verrechnen.", article: "Art. 265 OR", vergleich: "schlechter", fehlendeTatsache: null, basis: "Gesetzestext" },
  { clause: "Der Mietzins wird jährlich dem Landesindex der Konsumentenpreise angepasst. (Die Vertragsdauer steht nirgends.)", article: "Art. 269b OR", vergleich: "schlechter", fehlendeTatsache: "ob der Vertrag für mindestens fünf Jahre abgeschlossen ist", basis: "Gesetzestext" },
  { clause: "Kündigung mit drei Monaten Frist auf jedes Monatsende ausser Ende Dezember.", article: "Art. 266c OR", vergleich: "besser", fehlendeTatsache: null, basis: "Team" },
  { clause: "Die Untervermietung bedarf der schriftlichen Zustimmung der Vermieterin.", article: "Art. 262 Abs. 1 OR", vergleich: "gleich", fehlendeTatsache: null, basis: "Team" },
  { clause: "Der Mieter schliesst eine Privathaftpflichtversicherung ab.", article: null, vergleich: "nicht_geregelt", fehlendeTatsache: null, basis: "Team" },
  { clause: "Kleine Reinigungen und Ausbesserungen gehen zulasten des Mieters.", article: "Art. 259 OR", vergleich: "gleich", fehlendeTatsache: null, basis: "Gesetzestext" },
  { clause: "Das Depot wird auf einem Sparkonto auf den Namen des Mieters hinterlegt.", article: "Art. 257e Abs. 1 OR", vergleich: "gleich", fehlendeTatsache: null, basis: "Gesetzestext" },
  { clause: "Die Hausordnung ist Bestandteil des Mietvertrags.", article: null, vergleich: "nicht_geregelt", fehlendeTatsache: null, basis: "Team" },
];

export const examplesText = EXAMPLES.map(
  (e) => `«${e.clause}» → article: ${e.article ?? "null"}, vergleich: ${e.vergleich}, fehlendeTatsache: ${e.fehlendeTatsache ? `"${e.fehlendeTatsache}"` : "null"}`,
).join("\n");
