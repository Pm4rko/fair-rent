import "server-only";

/** Workers AI over its REST API: the app runs on Vercel, the model at Cloudflare (no training on inputs, nothing kept). */
export const MODELS = { gemma: "@cf/google/gemma-4-26b-a4b-it", mistral: "@cf/mistralai/mistral-small-3.1-24b-instruct" } as const;
export type ModelKey = keyof typeof MODELS;

type Part = { type: "text"; text: string } | { type: "image_url"; image_url: { url: string } };
export type Message = { role: "system" | "user"; content: string | Part[] };

export async function runModel(model: ModelKey, messages: Message[], opts: { schema?: object; maxTokens: number; think?: boolean }): Promise<unknown> {
  const account = process.env.CLOUDFLARE_ACCOUNT_ID;
  const token = process.env.CLOUDFLARE_AI_TOKEN;
  if (!account || !token) throw new Error("AI not configured");
  const body: Record<string, unknown> = { messages, temperature: 0.1 };
  if (model === "gemma") {
    body.max_completion_tokens = opts.maxTokens;
    // Gemma 4 reasons before answering by default: thousands of extra tokens, minutes of waiting.
    body.chat_template_kwargs = { enable_thinking: opts.think ?? false };
    if (opts.schema) body.response_format = { type: "json_schema", json_schema: { name: "result", schema: opts.schema, strict: true } };
  } else {
    body.max_tokens = opts.maxTokens; // Mistral on Workers AI documents `guided_json`, not `response_format`
    if (opts.schema) body.guided_json = opts.schema;
  }
  const res = await fetch(`https://api.cloudflare.com/client/v4/accounts/${account}/ai/run/${MODELS[model]}`, {
    method: "POST",
    headers: { Authorization: `Bearer ${token}`, "Content-Type": "application/json" },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(240_000),
  });
  const json = (await res.json().catch(() => null)) as { success?: boolean; errors?: unknown; result?: { response?: unknown; choices?: { message?: { content?: unknown } }[] } } | null;
  if (!res.ok || !json?.success) throw new Error(`Workers AI ${res.status}: ${JSON.stringify(json?.errors ?? null).slice(0, 300)}`);
  const out = json.result?.choices?.[0]?.message?.content ?? json.result?.response;
  if (!opts.schema) return out;
  return typeof out === "string" ? JSON.parse(out.replace(/^```(?:json)?\s*|\s*```$/g, "")) : out;
}
