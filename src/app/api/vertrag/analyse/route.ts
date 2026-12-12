import { services } from "@/services";
import type { ModelKey } from "@/server/contract/ai";
import { checkContract, UserError } from "@/server/contract/check";
import { allow, readUpload } from "@/server/contract/guard";

export const runtime = "nodejs";
export const maxDuration = 300; // Vercel Hobby maximum: photos and review are two model calls, the review alone can take ~100 s

/** One contract check. Nothing is stored: the files live only in this request. */
export async function POST(req: Request) {
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "local";
  if (!allow(ip)) return Response.json({ error: "Du hast in der letzten Stunde schon 10 Verträge geprüft. Versuch es später nochmals." }, { status: 429 });

  let form: FormData;
  try {
    form = await req.formData();
  } catch {
    return Response.json({ error: "Die Dateien sind zu gross oder unvollständig angekommen." }, { status: 413 });
  }
  const files = form.getAll("files").filter((f): f is File => f instanceof File);
  const upload = readUpload(await Promise.all(files.map(async (f) => ({ bytes: new Uint8Array(await f.arrayBuffer()) }))));
  if ("error" in upload) return Response.json({ error: upload.error }, { status: 400 });

  // Locally `?model=mistral` compares the two models; in production only AI_MODEL decides.
  const pick = process.env.NODE_ENV !== "production" ? (new URL(req.url).searchParams.get("model") ?? process.env.AI_MODEL) : process.env.AI_MODEL;
  const model: ModelKey = pick === "mistral" ? "mistral" : "gemma";
  try {
    const { clauses, counts, notice } = await checkContract(upload, model);
    return Response.json({
      source: "analyzed",
      fileName: files.length > 1 ? `${files.length} Fotos` : files[0].name,
      totalClauses: clauses.length,
      counts,
      clauses,
      notice,
      deletesOn: services.clock.today(), // nothing kept: «deleted» the day it was checked
    });
  } catch (e) {
    if (e instanceof UserError) return Response.json({ error: e.message, doc: e.doc }, { status: 422 });
    console.error("contract check failed", e instanceof Error ? e.message : e);
    return Response.json({ error: "Die Prüfung hat gerade nicht geklappt. Versuch es in einer Minute nochmals." }, { status: 502 });
  }
}
