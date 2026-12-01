import { columns, frame } from "./layout";

/** Whole-page placeholder until the flow state is hydrated or a (simulated) service has answered. */
export function Skeleton() {
  const bar = "rounded-card bg-surface motion-safe:animate-pulse";
  return (
    <div className={frame} aria-busy="true">
      <p className="sr-only" role="status">
        Wird geladen …
      </p>
      <div className={`${bar} h-11 w-40`} />
      <div className={`${bar} mt-8 h-12 max-w-[640px]`} />
      <div className={`${columns} mt-8`}>
        <div className={`${bar} h-80`} />
        <div className={`${bar} h-64`} />
      </div>
    </div>
  );
}
