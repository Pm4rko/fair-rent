import { BrandMark } from "./BrandMark";

/** The page ends on the brand's one colour field: forest, with the mark on its own white tile. */
export function Footer() {
  return (
    <footer className="bg-forest text-bg">
      <div className="mx-auto flex w-full max-w-[1344px] items-start gap-3.5 px-4 py-9 lg:px-8 lg:py-12">
        <span className="grid size-10 shrink-0 place-items-center rounded-[10px] bg-bg" aria-hidden>
          <BrandMark size={28} />
        </span>
        <div>
          <p className="t-body-s text-bg/90">FairRent ersetzt keine Rechtsberatung.</p>
          <p className="t-caption mt-1 text-bg/75">© 2026 FairRent · Schulprojekt M245</p>
        </div>
      </div>
    </footer>
  );
}
