export type Assessment = {
  increasePct: number | null;
  increaseChf: number | null;
  verdict: "moeglich" | "eher-nicht" | "unklar";
  reasons: ("erhoehung" | "zwangslage")[];
};

export function assessChallenge(input: {
  netRent: number;
  previousRent?: number | null;
  hardship?: boolean | null;
}): Assessment {
  const prev = input.previousRent != null && input.previousRent > 0 ? input.previousRent : null;
  const increaseChf = prev === null ? null : Math.round((input.netRent - prev) * 100) / 100;
  const increasePct = prev === null ? null : Math.round(((input.netRent - prev) / prev) * 1000) / 10;
  const reasons: Assessment["reasons"] = [];
  if (increasePct !== null && increasePct >= 10) reasons.push("erhoehung");
  if (input.hardship === true) reasons.push("zwangslage");
  const verdict = reasons.length ? "moeglich" : prev === null ? "unklar" : "eher-nicht";
  return { increasePct, increaseChf, verdict, reasons };
}
