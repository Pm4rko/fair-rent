import { Button } from "@/components/ui/Button";
import { frame } from "@/components/layout";

export default function NotFound() {
  return (
    <div className={`${frame} flex flex-col items-start gap-4`}>
      <p className="t-label-mono text-muted">Fehler 404</p>
      <h1 className="t-h1">Diese Seite gibt es nicht</h1>
      <p className="max-w-[68ch] text-base/6 text-ink-2 lg:text-lg/7">Vielleicht hat sich ein Tippfehler in die Adresse geschlichen.</p>
      <div className="mt-2 flex flex-wrap gap-3">
        <Button variant="primary" href="/">Zur Startseite</Button>
        <Button variant="secondary" href="/hilfe">Mietrecht-Hilfe</Button>
      </div>
    </div>
  );
}
