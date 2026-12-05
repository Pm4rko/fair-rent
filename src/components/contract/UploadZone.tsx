"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, Camera, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { cn } from "@/components/ui/cn";
import { checkSelection, MAX_UPLOAD, validateUpload } from "@/domain/contract/upload";
import { shrinkImage } from "@/lib/shrink-image";
import { refOf, setContractFiles } from "@/state/contract-file";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic";

/** Keeps the files in the contract-file holder and hands only name and size to `onFile` (flow state must stay serialisable).
 *  One PDF, or up to 10 photos (one per page); photos are shrunk to JPEG here, so they fit the server's 4 MB. */
export function UploadZone({ onFile }: { onFile: (f: { name: string; size: number }) => void }) {
  const errorId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);
  const [busy, setBusy] = useState(false);

  async function take(list: FileList | null) {
    const picked = list ? [...list] : [];
    if (!picked.length) return;
    const bad = picked.map(validateUpload).find((r) => !r.ok);
    if (bad && !bad.ok) return setError(bad.error);
    const sel = checkSelection(picked);
    if (!sel.ok) return setError(sel.error);
    setBusy(true);
    try {
      const files = sel.pdf ? picked : await Promise.all(picked.map(shrinkImage));
      if (files.reduce((n, f) => n + f.size, 0) > MAX_UPLOAD)
        return setError(sel.pdf ? "Das PDF ist grösser als 4 MB. Fotografiere die Seiten lieber ab." : "Die Fotos sind zusammen zu gross. Lade weniger Seiten hoch.");
      setError(null);
      setContractFiles(files);
      onFile(refOf(files));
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

  const described = error ? errorId : undefined;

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
        <div className="mt-5 flex w-full flex-col gap-3 lg:w-auto">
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
