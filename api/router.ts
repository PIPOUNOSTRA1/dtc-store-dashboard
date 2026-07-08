import { authRouter } from "./auth-router";
import { createRouter, publicQuery } from "./middleware";
import { productRouter } from "./routers/product-router";
import { orderRouter } from "./routers/order-router";
import { analyticsRouter } from "./routers/analytics-router";
import { pixelRouter } from "./routers/pixel-router";

export const appRouter = createRouter({
  ping: publicQuery.query(() => ({ ok: true, ts: Date.now() })),
  auth: authRouter,
  product: productRouter,
  order: orderRouter,
  analytics: analyticsRouter,
  pixel: pixelRouter,
});

export type AppRouter = typeof appRouter;
