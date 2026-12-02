import { BrandMark } from "./BrandMark";

export function Footer() {
  return (
    <footer className="border-t border-line bg-surface/60">
      <div className="mx-auto flex w-full max-w-[1344px] items-start gap-3 px-4 py-8 lg:px-8 lg:py-10">
        <BrandMark size={28} className="mt-0.5 shrink-0" />
        <div>
          <p className="t-body-s text-ink-2">FairRent ersetzt keine Rechtsberatung.</p>
          <p className="t-caption mt-1 text-muted">© 2026 FairRent · Schulprojekt M245</p>
        </div>
      </div>
    </footer>
  );
}
