import { Hono } from "hono";
import { bodyLimit } from "hono/body-limit";
import type { HttpBindings } from "@hono/node-server";
import { fetchRequestHandler } from "@trpc/server/adapters/fetch";
import { appRouter } from "./router";
import { createContext } from "./context";
import { env } from "./lib/env";
import { createOAuthCallbackHandler } from "./kimi/auth";
import { Paths } from "@contracts/constants";
import { getDb } from "./queries/connection";
import { products } from "@db/schema";
import { sql } from "drizzle-orm";

const app = new Hono<{ Bindings: HttpBindings }>();

app.use(bodyLimit({ maxSize: 50 * 1024 * 1024 }));
app.get(Paths.oauthCallback, createOAuthCallbackHandler());

// ─── Auto-migration + Seed on Startup ─────────────────────────────────────

async function runMigration() {
  try {
    const db = getDb();

    // Check if products table has data
    const [countResult] = await db
      .select({ count: sql<number>`count(*)` })
      .from(products);

    if ((countResult?.count ?? 0) === 0) {
      console.log("[BOOT] Seeding initial products...");

      const seedProducts = [
        {
          name: "NAWAB Nourishing Hair Oil",
          slug: "nourishing-hair-oil",
          description:
            "Our signature Nourishing Hair Oil is a luxurious blend of pure Moroccan Argan Oil, Sweet Almond Oil, and Vitamin E. Specially formulated for the harsh Middle Eastern climate, this lightweight elixir penetrates deep into hair follicles to repair damage, reduce frizz, and restore natural shine. Perfect for all hair types including color-treated and chemically processed hair. Use daily for visible results within 2 weeks.",
          shortDescription: "Luxurious argan oil blend for silky, frizz-free hair. 60ml.",
          price: "149.00",
          comparePrice: "199.00",
          images: ["/images/product-hair-oil.jpg"] as string[],
          category: "hair-oil",
          tags: ["bestseller", "argan-oil", "frizz-control", "shine"] as string[],
          inventory: 100,
          sku: "NAW-OIL-001",
          weight: 120,
          ingredients:
            "Argania Spinosa (Argan) Oil, Prunus Amygdalus Dulcis (Sweet Almond) Oil, Tocopherol (Vitamin E), Fragrance (Parfum), Limonene, Linalool.",
          howToUse:
            "Apply 2-3 drops to damp or dry hair. Focus on mid-lengths and ends. Style as usual. For deep treatment, apply generously and leave overnight.",
          isActive: "active" as const,
          isFeatured: "yes" as const,
        },
        {
          name: "NAWAB Keratin Repair Hair Mask",
          slug: "keratin-repair-hair-mask",
          description:
            "Intensive Keratin Repair Hair Mask delivers salon-quality treatment at home. Infused with hydrolyzed keratin, shea butter, and silk proteins, this rich mask reconstructs damaged hair fibers from within. Ideal for heat-damaged, brittle, or chemically treated hair. Experience smoother, stronger, and more manageable hair after just one use.",
          shortDescription: "Deep keratin treatment for damaged hair. 250ml jar.",
          price: "189.00",
          comparePrice: "249.00",
          images: ["/images/product-hair-mask.jpg"] as string[],
          category: "hair-mask",
          tags: ["keratin", "repair", "deep-treatment", "salon"] as string[],
          inventory: 85,
          sku: "NAW-MSK-002",
          weight: 300,
          ingredients:
            "Aqua, Cetearyl Alcohol, Hydrolyzed Keratin, Butyrospermum Parkii (Shea) Butter, Silk Amino Acids, Behentrimonium Chloride, Glycerin, Panthenol, Fragrance.",
          howToUse:
            "After shampooing, apply generously to wet hair. Leave for 10-15 minutes. Rinse thoroughly. Use 1-2 times per week for best results.",
          isActive: "active" as const,
          isFeatured: "yes" as const,
        },
        {
          name: "NAWAB Hair Growth Serum",
          slug: "hair-growth-serum",
          description:
            "Advanced Hair Growth Serum featuring Redensyl, Biotin, and Caffeine — the gold standard in hair science. This lightweight, non-greasy formula stimulates dormant hair follicles, promotes new growth, and reduces hair fall. Clinically inspired ingredients work synergistically to give you thicker, fuller hair within 90 days of consistent use.",
          shortDescription: "Stimulates growth & reduces hair fall. 30ml.",
          price: "219.00",
          comparePrice: "289.00",
          images: ["/images/product-serum.jpg"] as string[],
          category: "serum",
          tags: ["growth", "anti-hairfall", "biotin", "caffeine"] as string[],
          inventory: 60,
          sku: "NAW-SRM-003",
          weight: 80,
          ingredients:
            "Aqua, Redensyl, Biotin, Caffeine, Niacinamide, Panthenol, Glycerin, Propylene Glycol, Phenoxyethanol, Fragrance.",
          howToUse:
            "Apply 1ml directly to scalp using dropper. Massage gently for 2-3 minutes. Do not rinse. Use twice daily — morning and evening.",
          isActive: "active" as const,
          isFeatured: "yes" as const,
        },
        {
          name: "NAWAB Argan Oil Shampoo",
          slug: "argan-oil-shampoo",
          description:
            "Sulfate-free Argan Oil Shampoo gently cleanses while preserving your hair's natural moisture barrier. Enriched with organic argan oil, aloe vera, and pro-vitamin B5, this luxurious formula produces a rich lather that removes impurities without stripping essential oils. Leaves hair feeling clean, soft, and incredibly manageable.",
          shortDescription: "Sulfate-free cleansing with argan oil. 300ml.",
          price: "129.00",
          comparePrice: "169.00",
          images: ["/images/product-shampoo.jpg"] as string[],
          category: "shampoo",
          tags: ["sulfate-free", "argan-oil", "daily-use", "moisturizing"] as string[],
          inventory: 120,
          sku: "NAW-SHP-004",
          weight: 350,
          ingredients:
            "Aqua, Sodium Cocoyl Isethionate, Cocamidopropyl Betaine, Argania Spinosa Kernel Oil, Aloe Barbadensis Leaf Juice, Panthenol, Glycerin, Citric Acid, Fragrance, Sodium Benzoate.",
          howToUse:
            "Wet hair thoroughly. Apply a generous amount and massage into scalp. Rinse well. Follow with NAWAB Keratin Repair Hair Mask for best results.",
          isActive: "active" as const,
          isFeatured: "no" as const,
        },
      ];

      for (const product of seedProducts) {
        await db.insert(products).values(product);
      }

      console.log("[BOOT] Seeded 4 products successfully.");
    }

    console.log("[BOOT] Migration check complete.");
  } catch (err) {
    console.error("[BOOT] Migration/seed error:", err);
  }
}

// Run migration on startup
runMigration();

// ─── tRPC Handler ───────────────────────────────────────────────────────────

app.use("/api/trpc/*", async (c) => {
  return fetchRequestHandler({
    endpoint: "/api/trpc",
    req: c.req.raw,
    router: appRouter,
    createContext,
  });
});

// ─── Google Sheets Webhook (Order → Sheet) ────────────────────────────────

app.post("/api/webhooks/sheets/order", async (c) => {
  try {
    const body = await c.req.json();
    const { order, items } = body;

    if (!env.googleSheetsId || !env.googleClientEmail || !env.googlePrivateKey) {
      return c.json({ error: "Google Sheets not configured" }, 500);
    }

    // Format items for sheet
    const itemsText = items
      .map((i: { productName: string; quantity: number; price: string }) =>
        `${i.productName} x${i.quantity} (${i.price} SAR)`
      )
      .join(" | ");

    const row = [
      new Date().toISOString(),
      order.orderNumber,
      order.customerName,
      order.customerPhone,
      order.customerEmail ?? "",
      order.shippingAddress,
      order.city,
      order.paymentMethod.toUpperCase(),
      order.total,
      order.status,
      itemsText,
      order.source ?? "website",
    ];

    // Append to Google Sheet using Sheets API
    const token = await getGoogleAccessToken();
    const range = "Orders!A:L";

    await fetch(
      `https://sheets.googleapis.com/v4/spreadsheets/${env.googleSheetsId}/values/${range}:append?valueInputOption=RAW`,
      {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          values: [row],
        }),
      }
    );

    return c.json({ success: true });
  } catch (err) {
    console.error("[SHEETS] Error:", err);
    return c.json({ error: "Failed to sync to sheets" }, 500);
  }
});

// Google OAuth2 access token for service account
async function getGoogleAccessToken(): Promise<string> {
  const now = Math.floor(Date.now() / 1000);
  const claim = {
    iss: env.googleClientEmail,
    scope: "https://www.googleapis.com/auth/spreadsheets",
    aud: "https://oauth2.googleapis.com/token",
    iat: now,
    exp: now + 3600,
  };

  // Create JWT
  const header = btoa(JSON.stringify({ alg: "RS256", typ: "JWT" }));
  const payload = btoa(JSON.stringify(claim));
  const signingInput = `${header}.${payload}`;

  // Sign with private key
  const privateKey = env.googlePrivateKey.replace(/\\n/g, "\n");
  const encoder = new TextEncoder();
  const keyData = encoder.encode(signingInput);

  // Import private key
  const cryptoKey = await crypto.subtle.importKey(
    "pkcs8",
    pemToArrayBuffer(privateKey),
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" },
    false,
    ["sign"]
  );

  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", cryptoKey, keyData);
  const signedJwt = `${signingInput}.${btoa(String.fromCharCode(...new Uint8Array(signature)))}`;

  // Exchange JWT for access token
  const res = await fetch("https://oauth2.googleapis.com/token", {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body: new URLSearchParams({
      grant_type: "urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion: signedJwt,
    }),
  });

  const data = await res.json() as { access_token: string };
  return data.access_token;
}

function pemToArrayBuffer(pem: string): ArrayBuffer {
  const b64 = pem
    .replace(/-----BEGIN PRIVATE KEY-----/g, "")
    .replace(/-----END PRIVATE KEY-----/g, "")
    .replace(/\s/g, "");
  const binary = atob(b64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

// ─── Health Check ───────────────────────────────────────────────────────────

app.get("/api/health", (c) => c.json({ ok: true, ts: Date.now() }));

// ─── 404 Fallback ───────────────────────────────────────────────────────────

app.all("/api/*", (c) => c.json({ error: "Not Found" }, 404));

export default app;

// ─── Production Server ──────────────────────────────────────────────────────

if (env.isProduction) {
  const { serve } = await import("@hono/node-server");
  const { serveStaticFiles } = await import("./lib/vite");
  serveStaticFiles(app);

  const port = parseInt(process.env.PORT || "3000");
  serve({ fetch: app.fetch, port }, () => {
    console.log(`Server running on http://localhost:${port}/`);
  });
}
