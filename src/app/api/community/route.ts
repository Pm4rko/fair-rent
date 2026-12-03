import { communityMedians } from "@/server/community";

/** Community medians for one room count; only groups with at least 10 contributions. */
export async function GET(req: Request) {
  const rooms = Number(new URL(req.url).searchParams.get("rooms"));
  return Response.json(await communityMedians(rooms), { headers: { "Cache-Control": "public, max-age=300" } });
}
