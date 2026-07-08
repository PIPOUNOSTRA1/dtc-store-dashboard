import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { products } from "@db/schema";
import { eq, and } from "drizzle-orm";

export const productRouter = createRouter({
  // List all active products
  list: publicQuery.query(async () => {
    const db = getDb();
    return db
      .select()
      .from(products)
      .where(eq(products.isActive, "active"))
      .orderBy(products.createdAt);
  }),

  // Get featured products
  featured: publicQuery.query(async () => {
    const db = getDb();
    return db
      .select()
      .from(products)
      .where(and(eq(products.isActive, "active"), eq(products.isFeatured, "yes")))
      .orderBy(products.createdAt);
  }),

  // Get single product by slug
  getBySlug: publicQuery
    .input(z.object({ slug: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [product] = await db
        .select()
        .from(products)
        .where(and(eq(products.slug, input.slug), eq(products.isActive, "active")))
        .limit(1);
      return product ?? null;
    }),

  // Get single product by ID
  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [product] = await db
        .select()
        .from(products)
        .where(eq(products.id, input.id))
        .limit(1);
      return product ?? null;
    }),
});
