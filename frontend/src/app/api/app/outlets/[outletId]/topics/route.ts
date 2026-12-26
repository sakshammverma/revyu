import { handler, parseJson } from "@/server/http";
import { ownOutlet, type OutletCtx } from "@/server/hubRoute";
import { getTopics, putTopics, topicsBody } from "@/server/services/topics";

export const GET = handler(async (request: Request, ctx: OutletCtx) => {
  const { db, outlet } = await ownOutlet(request, ctx);
  return Response.json(await getTopics(db, outlet.id));
});

export const PUT = handler(async (request: Request, ctx: OutletCtx) => {
  const { db, outlet } = await ownOutlet(request, ctx);
  return Response.json(await putTopics(db, outlet.id, await parseJson(request, topicsBody)));
});
