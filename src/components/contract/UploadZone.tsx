"use client";

import { useId, useRef, useState, type ChangeEvent, type DragEvent } from "react";
import { AlertCircle, Camera, Upload } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { IconTile } from "@/components/ui/IconTile";
import { cn } from "@/components/ui/cn";
import { validateUpload } from "@/domain/contract/upload";
import { setContractFile } from "@/state/contract-file";

const ACCEPT = ".pdf,.jpg,.jpeg,.png,.heic";

/** Keeps the File in the contract-file holder and hands only name and size to `onFile` (flow state must stay serialisable). */
export function UploadZone({ onFile }: { onFile: (f: { name: string; size: number }) => void }) {
  const errorId = useId();
  const fileRef = useRef<HTMLInputElement>(null);
  const cameraRef = useRef<HTMLInputElement>(null);
  const [error, setError] = useState<string | null>(null);
  const [over, setOver] = useState(false);

  function take(file: File | undefined) {
    if (!file) return;
    const res = validateUpload(file);
    if (!res.ok) return setError(res.error);
    setError(null);
    setContractFile(file);
    onFile({ name: file.name, size: file.size });
  }

  function onChange(e: ChangeEvent<HTMLInputElement>) {
    take(e.target.files?.[0]);
    e.target.value = ""; // lets the same file be chosen again after an error
  }

  function onDrop(e: DragEvent) {
    e.preventDefault();
    setOver(false);
    take(e.dataTransfer.files[0]);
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
        <input ref={fileRef} type="file" accept={ACCEPT} onChange={onChange} hidden />
        <input ref={cameraRef} type="file" accept="image/*" capture="environment" onChange={onChange} hidden />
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
