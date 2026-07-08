import { z } from "zod";
import { createRouter, publicQuery, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { orders, orderItems, products } from "@db/schema";
import { eq, desc, sql } from "drizzle-orm";
import { nanoid } from "nanoid";

const orderItemSchema = z.object({
  productId: z.number(),
  quantity: z.number().min(1),
  price: z.string(),
  total: z.string(),
});

const createOrderSchema = z.object({
  customerName: z.string().min(1),
  customerEmail: z.string().email().optional(),
  customerPhone: z.string().min(1),
  shippingAddress: z.string().min(1),
  city: z.string().min(1),
  postalCode: z.string().optional(),
  paymentMethod: z.enum(["cod", "card", "tamara", "apple_pay", "stc_pay"]),
  notes: z.string().optional(),
  items: z.array(orderItemSchema).min(1),
  subtotal: z.string(),
  shipping: z.string(),
  discount: z.string(),
  total: z.string(),
  source: z.string().default("website"),
  fbEventId: z.string().optional(),
  ttEventId: z.string().optional(),
  scEventId: z.string().optional(),
});

// Generate order number: NAW-XXXXXX
function generateOrderNumber(): string {
  return `NAW-${nanoid(6).toUpperCase()}`;
}

export const orderRouter = createRouter({
  // Create a new order
  create: publicQuery
    .input(createOrderSchema)
    .mutation(async ({ input }) => {
      const db = getDb();
      const orderNumber = generateOrderNumber();

      // Insert order
      const [order] = await db.insert(orders).values({
        orderNumber,
        customerName: input.customerName,
        customerEmail: input.customerEmail,
        customerPhone: input.customerPhone,
        shippingAddress: input.shippingAddress,
        city: input.city,
        postalCode: input.postalCode,
        paymentMethod: input.paymentMethod,
        subtotal: input.subtotal,
        shipping: input.shipping,
        discount: input.discount,
        total: input.total,
        notes: input.notes,
        source: input.source,
        fbEventId: input.fbEventId,
        ttEventId: input.ttEventId,
        scEventId: input.scEventId,
        status: "pending",
        paymentStatus: input.paymentMethod === "cod" ? "pending" : "pending",
      });

      const orderId = order.insertId;

      // Insert order items with product names
      for (const item of input.items) {
        const [product] = await db
          .select()
          .from(products)
          .where(eq(products.id, item.productId))
          .limit(1);

        await db.insert(orderItems).values({
          orderId: Number(orderId),
          productId: item.productId,
          productName: product?.name ?? "Unknown Product",
          productImage: product?.images ? JSON.parse(JSON.stringify(product.images))[0] : null,
          quantity: item.quantity,
          price: item.price,
          total: item.total,
        });

        // Decrease inventory
        if (product) {
          await db
            .update(products)
            .set({ inventory: sql`${products.inventory} - ${item.quantity}` })
            .where(eq(products.id, item.productId));
        }
      }

      return { id: Number(orderId), orderNumber };
    }),

  // Get order by ID (public - for thank you page)
  getById: publicQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.id))
        .limit(1);

      if (!order) return null;

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, input.id));

      return { ...order, items };
    }),

  // Get order by order number
  getByNumber: publicQuery
    .input(z.object({ orderNumber: z.string() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.orderNumber, input.orderNumber))
        .limit(1);

      if (!order) return null;

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, order.id));

      return { ...order, items };
    }),

  // ─── Admin Routes ─────────────────────────────────────────────────────────

  // List all orders (admin only)
  list: adminQuery.query(async () => {
    const db = getDb();
    return db.select().from(orders).orderBy(desc(orders.createdAt));
  }),

  // Get order with items (admin only)
  getAdmin: adminQuery
    .input(z.object({ id: z.number() }))
    .query(async ({ input }) => {
      const db = getDb();
      const [order] = await db
        .select()
        .from(orders)
        .where(eq(orders.id, input.id))
        .limit(1);

      if (!order) return null;

      const items = await db
        .select()
        .from(orderItems)
        .where(eq(orderItems.orderId, input.id));

      return { ...order, items };
    }),

  // Update order status (admin only)
  updateStatus: adminQuery
    .input(
      z.object({
        id: z.number(),
        status: z.enum([
          "pending",
          "confirmed",
          "processing",
          "shipped",
          "delivered",
          "cancelled",
          "refunded",
        ]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(orders)
        .set({ status: input.status })
        .where(eq(orders.id, input.id));
      return { success: true };
    }),

  // Update payment status (admin only)
  updatePayment: adminQuery
    .input(
      z.object({
        id: z.number(),
        paymentStatus: z.enum(["pending", "paid", "failed", "refunded"]),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();
      await db
        .update(orders)
        .set({ paymentStatus: input.paymentStatus })
        .where(eq(orders.id, input.id));
      return { success: true };
    }),

  // Delete order (admin only)
  delete: adminQuery
    .input(z.object({ id: z.number() }))
    .mutation(async ({ input }) => {
      const db = getDb();
      // Delete order items first
      await db.delete(orderItems).where(eq(orderItems.orderId, input.id));
      // Delete order
      await db.delete(orders).where(eq(orders.id, input.id));
      return { success: true };
    }),
});
