"use client";
import { useState } from "react";

/** «Erzähl es weiter»: the phone's own share sheet where there is one, else the link goes to the clipboard. */
export function ShareButton({ className }: { className?: string }) {
  const [copied, setCopied] = useState(false);
  async function share() {
    const data = { title: "FairRent", text: "Ist deine Miete fair? Vergleiche sie mit deinem Kanton.", url: location.origin + "/" };
    if (navigator.share) {
      // A closed share sheet rejects: nothing to do then.
      await navigator.share(data).catch(() => {});
      return;
    }
    await navigator.clipboard.writeText(data.url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  }
  return (
    <button type="button" onClick={share} className={className}>
      <span className="word-draw">{copied ? "Link kopiert" : "Erzähl es weiter"}</span>
      <span aria-live="polite" className="sr-only">{copied ? "Der Link zu FairRent ist in der Zwischenablage." : ""}</span>
    </button>
  );
}
