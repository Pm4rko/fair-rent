"use client";

import { useEffect, useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, Camera, Plus, Upload, X } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { cn } from "@/components/ui/cn";
import { checkSelection, MAX_PHOTOS, MAX_UPLOAD, validateUpload } from "@/domain/contract/upload";
import { shrinkImage } from "@/lib/shrink-image";
import { refOf, setContractFiles } from "@/state/contract-file";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic";

/** Keeps the files in the contract-file holder and hands only name and size to `onFile` (flow state must stay serialisable).
 *  A PDF starts the check at once. Photos (one per page, up to 10) are collected first, so a phone can take the pages
 *  one after another; «Vertrag prüfen» then hands them over. Photos are shrunk to JPEG here, so they fit the server's 4 MB. */
export function UploadZone({ onFile }: { onFile: (f: { name: string; size: number }) => void }) {
  const errorId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);
  // Each collected photo with its preview URL; URLs are revoked when a page is removed and when the zone unmounts.
  const [pages, setPages] = useState<{ file: File; url: string }[]>([]);
  const pagesRef = useRef(pages);
  useEffect(() => {
    pagesRef.current = pages;
  }, [pages]);
  useEffect(() => () => pagesRef.current.forEach((p) => URL.revokeObjectURL(p.url)), []);

  async function take(list: FileList | null) {
    const picked = list ? [...list] : [];
    if (!picked.length) return;
    const bad = picked.map(validateUpload).find((r) => !r.ok);
    if (bad && !bad.ok) return setError(bad.error);
    const sel = checkSelection([...pages.map((p) => p.file), ...picked]);
    if (!sel.ok) return setError(sel.error);
    setBusy(true);
    try {
      if (sel.pdf) {
        if (picked[0].size > MAX_UPLOAD) return setError("Das PDF ist grösser als 4 MB. Fotografiere die Seiten lieber ab.");
        setError(null);
        setContractFiles(picked);
        return onFile(refOf(picked));
      }
      const shrunk = await Promise.all(picked.map(shrinkImage));
      if ([...pages.map((p) => p.file), ...shrunk].reduce((n, f) => n + f.size, 0) > MAX_UPLOAD)
        return setError("Die Fotos sind zusammen zu gross. Lade weniger Seiten hoch.");
      setError(null);
      setPages([...pages, ...shrunk.map((file) => ({ file, url: URL.createObjectURL(file) }))]);
    } catch {
      setError("Ein Foto konnte dein Browser nicht lesen. Lade es bitte als JPG oder PNG hoch.");
    } finally {
      setBusy(false);
    }
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    take(e.target.files);
    e.target.value = ""; // lets the same file be chosen again after an error
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    take(e.dataTransfer.files);
  }

  function submit() {
    const files = pages.map((p) => p.file);
    setContractFiles(files);
    onFile(refOf(files));
  }

  function remove(i: number) {
    URL.revokeObjectURL(pages[i].url);
    setPages(pages.filter((_, j) => j !== i));
  }

  const described = error ? errorId : undefined;
  const full = pages.length >= MAX_PHOTOS;

  return (
    <div className="flex flex-col gap-3">
      <div
        onDragOver={(e) => {
          e.preventDefault();
          setOver(true);
        }}
        onDragLeave={() => setOver(false)}
        onDrop={onDrop}
        className={cn(
          "flex flex-col items-center rounded-card border-2 border-dashed px-5 py-8 text-center transition-[border-color,background-color,scale] duration-200 ease-ui lg:py-12",
          over ? "border-green-ink bg-green-soft motion-safe:scale-[1.01]" : error ? "border-bad bg-paper" : "border-line-strong bg-paper",
        )}
      >
        <IconTile icon={Upload} size={48} />
        <p className="t-h3 mt-5 text-ink">
          <span className="lg:hidden">Foto oder PDF hochladen</span>
          <span className="max-lg:hidden">Mietvertrag hierher ziehen</span>
        </p>
        <p className="t-body-s mt-2 text-muted">
          <span className="lg:hidden">Auch mehrere Seiten möglich</span>
          <span className="max-lg:hidden">PDF, JPG oder Handyfoto · auch mehrere Seiten</span>
        </p>
        <div className={cn("mt-5 flex w-full flex-col gap-3 lg:w-auto", pages.length > 0 && "hidden")}>
          <Button variant="primary" onClick={() => cameraRef.current?.click()} aria-describedby={described} className="w-full lg:hidden">
            <Camera size={20} strokeWidth={2} aria-hidden />
            Vertrag fotografieren
          </Button>
          <Button variant="secondary" size="m" onClick={() => fileRef.current?.click()} aria-describedby={described} className="max-lg:h-14 max-lg:w-full">
            Datei auswählen
          </Button>
        </div>
        <input ref={fileRef} type="file" accept={ACCEPT} multiple onChange={onChange} hidden />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" multiple onChange={onChange} hidden />
        {pages.length > 0 && (
          <div className="mt-6 w-full border-t border-line pt-5 text-left">
            <p className="t-body font-semibold text-ink" aria-live="polite">
              {pages.length === 1 ? "1 Seite bereit" : `${pages.length} Seiten bereit`}
            </p>
            <ol className="mt-3 flex flex-wrap gap-3">
              {pages.map((p, i) => (
                <li key={p.url} className="relative">
                  {/* eslint-disable-next-line @next/next/no-img-element -- local blob preview, not an optimisable asset */}
                  <img src={p.url} alt={`Seite ${i + 1}`} className="h-24 w-[72px] rounded-[8px] border border-line object-cover" />
                  <span className="t-caption absolute bottom-1 left-1 rounded-[6px] bg-ink px-1.5 text-paper" aria-hidden>
                    {i + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => remove(i)}
                    className="absolute -top-2 -right-2 grid size-7 place-items-center rounded-full border border-line bg-paper text-ink hover:border-ink"
                    aria-label={`Seite ${i + 1} entfernen`}
                  >
                    <X size={14} strokeWidth={2.5} aria-hidden />
                  </button>
                </li>
              ))}
            </ol>
            <div className="mt-5 flex flex-col gap-3 lg:flex-row">
              <Button variant="primary" arrow onClick={submit} className="w-full lg:w-auto">
                Vertrag prüfen
              </Button>
              {!full && (
                <>
                  <Button variant="secondary" onClick={() => cameraRef.current?.click()} className="w-full lg:hidden">
                    <Camera size={20} strokeWidth={2} aria-hidden />
                    Nächste Seite fotografieren
                  </Button>
                  <Button variant="secondary" onClick={() => fileRef.current?.click()} className="w-full max-lg:hidden lg:w-auto">
                    <Plus size={20} strokeWidth={2} aria-hidden />
                    Weitere Seite hinzufügen
                  </Button>
                </>
              )}
            </div>
          </div>
        )}
        {busy && (
          <p role="status" className="t-body-s mt-4 text-ink-2">
            Fotos werden vorbereitet …
          </p>
        )}
      </div>
      {error && (
        <p id={errorId} role="alert" className="t-body-s flex items-start gap-1.5 text-bad">
          <AlertCircle size={16} className="mt-0.5 shrink-0" aria-hidden />
          {error}
        </p>
      )}
    </div>
  );
}
