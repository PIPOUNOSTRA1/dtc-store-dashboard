import { createRouter, adminQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { orders, orderItems, products } from "@db/schema";
import { sql, desc, gte } from "drizzle-orm";

export const analyticsRouter = createRouter({
  // Dashboard summary stats
  summary: adminQuery.query(async () => {
    const db = getDb();

    // Total orders
    const [orderCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders);

    // Total revenue
    const [revenue] = await db
      .select({ total: sql<number>`coalesce(sum(${orders.total}), 0)` })
      .from(orders)
      .where(sql`${orders.status} != 'cancelled'`);

    // Orders today
    const [todayOrders] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(gte(orders.createdAt, sql`DATE(NOW())`));

    // Revenue today
    const [todayRevenue] = await db
      .select({ total: sql<number>`coalesce(sum(${orders.total}), 0)` })
      .from(orders)
      .where(sql`${orders.createdAt} >= DATE(NOW()) AND ${orders.status} != 'cancelled'`);

    // Pending orders
    const [pendingCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(orders)
      .where(sql`${orders.status} = 'pending'`);

    // Total products
    const [productCount] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products);

    return {
      totalOrders: orderCount?.count ?? 0,
      totalRevenue: Number(revenue?.total ?? 0),
      todayOrders: todayOrders?.count ?? 0,
      todayRevenue: Number(todayRevenue?.total ?? 0),
      pendingOrders: pendingCount?.count ?? 0,
      totalProducts: productCount?.count ?? 0,
    };
  }),

  // Orders by status
  ordersByStatus: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        status: orders.status,
        count: sql<number>`count(*)`,
      })
      .from(orders)
      .groupBy(orders.status);
  }),

  // Revenue by date (last 30 days)
  revenueByDate: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        date: sql<string>`DATE(${orders.createdAt})`,
        revenue: sql<number>`coalesce(sum(${orders.total}), 0)`,
        orders: sql<number>`count(*)`,
      })
      .from(orders)
      .where(sql`${orders.createdAt} >= DATE_SUB(NOW(), INTERVAL 30 DAY) AND ${orders.status} != 'cancelled'`)
      .groupBy(sql`DATE(${orders.createdAt})`)
      .orderBy(sql`DATE(${orders.createdAt})`);
  }),

  // Top selling products
  topProducts: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        productId: orderItems.productId,
        productName: orderItems.productName,
        totalSold: sql<number>`sum(${orderItems.quantity})`,
        revenue: sql<number>`coalesce(sum(${orderItems.total}), 0)`,
      })
      .from(orderItems)
      .innerJoin(orders, sql`${orderItems.orderId} = ${orders.id}`)
      .where(sql`${orders.status} != 'cancelled'`)
      .groupBy(orderItems.productId, orderItems.productName)
      .orderBy(sql`sum(${orderItems.quantity}) DESC`)
      .limit(10);
  }),

  // Recent orders
  recentOrders: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select()
      .from(orders)
      .orderBy(desc(orders.createdAt))
      .limit(10);
  }),

  // Payment method breakdown
  paymentMethods: adminQuery.query(async () => {
    const db = getDb();
    return db
      .select({
        method: orders.paymentMethod,
        count: sql<number>`count(*)`,
        revenue: sql<number>`coalesce(sum(${orders.total}), 0)`,
      })
      .from(orders)
      .where(sql`${orders.status} != 'cancelled'`)
      .groupBy(orders.paymentMethod);
  }),
});
