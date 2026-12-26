import { z } from "zod";

import { handler, HttpError, parseJson } from "@/server/http";
import { ownOutlet, type OutletCtx } from "@/server/hubRoute";
import { setSitePublished, siteState } from "@/server/services/shopPage";

const body = z.object({ published: z.boolean() });

export const GET = handler(async (request: Request, ctx: OutletCtx) => {
  const { db, outlet } = await ownOutlet(request, ctx);
  return Response.json(await siteState(db, outlet));
});

export const PUT = handler(async (request: Request, ctx: OutletCtx) => {
  const { db, outlet } = await ownOutlet(request, ctx);
  const { published } = await parseJson(request, body);
  if (published && (await siteState(db, outlet)).missing.length) throw new HttpError(409, "PROFILE_INCOMPLETE");
  return Response.json(await setSitePublished(db, outlet, published));
});
