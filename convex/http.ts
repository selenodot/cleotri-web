import { httpRouter } from "convex/server";
import { httpAction } from "./_generated/server";
import { internal } from "./_generated/api";
import { authComponent, createAuth } from "./auth";
import { hashApiKey } from "./keyHash";

const http = httpRouter();
authComponent.registerRoutes(http, createAuth);

http.route({
  pathPrefix: "/api/whitelists/",
  method: "GET",
  handler: httpAction(async (ctx, request) => {
    const whitelist = new URL(request.url).pathname
      .split("/")
      .filter(Boolean)
      .at(-1)
      ?.toUpperCase();
    if (
      whitelist !== "TESTER" &&
      whitelist !== "ROSTER" &&
      whitelist !== "ASTRIX_ROSTER"
    ) {
      return Response.json({ error: "Unknown whitelist" }, { status: 404 });
    }

    const header = request.headers.get("authorization") ?? "";
    const key = header.startsWith("Bearer ") ? header.slice(7) : "";
    if (!/^clt_[a-f0-9]{64}$/.test(key)) {
      return Response.json(
        { error: "Valid API key required" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    const result = await ctx.runQuery(internal.whitelists.readForApiKey, {
      keyHash: await hashApiKey(key),
      whitelist,
    });
    if (!result) {
      return Response.json(
        { error: "Invalid or revoked API key" },
        { status: 401, headers: { "Cache-Control": "no-store" } },
      );
    }

    return Response.json(result, {
      headers: { "Cache-Control": "no-store" },
    });
  }),
});

export default http;
