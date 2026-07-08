import { z } from "zod";
import { createRouter, publicQuery } from "../middleware";
import { getDb } from "../queries/connection";
import { pixelEvents } from "@db/schema";

// Server-side CAPI tracking utilities
const FB_API_VERSION = "v18.0";

// Hash utility for CAPI (SHA-256)
async function sha256Hash(data: string): Promise<string> {
  if (!data) return "";
  const encoder = new TextEncoder();
  const hashBuffer = await crypto.subtle.digest("SHA-256", encoder.encode(data.trim().toLowerCase()));
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  return hashArray.map((b) => b.toString(16).padStart(2, "0")).join("");
}

// Send Facebook CAPI event
async function sendFacebookCapi(params: {
  eventName: string;
  eventId: string;
  pixelId: string;
  accessToken: string;
  email?: string;
  phone?: string;
  fbp?: string;
  fbc?: string;
  value?: number;
  currency?: string;
  contentIds?: string[];
  contentName?: string;
  contentType?: string;
  numItems?: number;
}) {
  const { pixelId, accessToken, ...rest } = params;
  if (!pixelId || !accessToken) return { success: false, error: "Missing credentials" };

  const userData: Record<string, string> = {};
  if (rest.email) userData.em = await sha256Hash(rest.email);
  if (rest.phone) {
    // TikTok requires + before number for phone
    const cleanPhone = rest.phone.replace(/\D/g, "");
    userData.ph = await sha256Hash("+" + cleanPhone);
  }
  if (rest.fbp) userData.fbp = rest.fbp;
  if (rest.fbc) userData.fbc = rest.fbc;

  const payload = {
    data: [
      {
        event_name: rest.eventName,
        event_id: rest.eventId,
        event_time: Math.floor(Date.now() / 1000),
        user_data: userData,
        action_source: "website",
        custom_data: {
          value: rest.value,
          currency: rest.currency ?? "SAR",
          content_ids: rest.contentIds,
          content_name: rest.contentName,
          content_type: rest.contentType ?? "product",
          num_items: rest.numItems,
        },
      },
    ],
  };

  try {
    const res = await fetch(
      `https://graph.facebook.com/${FB_API_VERSION}/${pixelId}/events?access_token=${accessToken}`,
      {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      }
    );
    return await res.json();
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

// Send TikTok CAPI event
async function sendTikTokCapi(params: {
  eventName: string;
  eventId: string;
  pixelId: string;
  accessToken: string;
  email?: string;
  phone?: string;
  ttp?: string;
  value?: number;
  currency?: string;
  contentIds?: string[];
  contentName?: string;
  contentType?: string;
}) {
  const { pixelId, accessToken, ...rest } = params;
  if (!pixelId || !accessToken) return { success: false, error: "Missing credentials" };

  const userData: Record<string, unknown> = {};
  if (rest.email) userData.email = await sha256Hash(rest.email);
  if (rest.phone) {
    const cleanPhone = rest.phone.replace(/\D/g, "");
    userData.phone = await sha256Hash("+" + cleanPhone);
  }
  if (rest.ttp) userData.ttp = rest.ttp;

  const payload = {
    event_source: "web",
    event_source_id: pixelId,
    data: [
      {
        event: rest.eventName,
        event_id: rest.eventId,
        timestamp: new Date().toISOString(),
        user: userData,
        properties: {
          value: rest.value,
          currency: rest.currency ?? "SAR",
          contents: rest.contentIds?.map((id) => ({
            content_id: id,
            content_type: rest.contentType ?? "product",
            content_name: rest.contentName,
          })),
        },
      },
    ],
  };

  try {
    const res = await fetch(
      `https://business-api.tiktok.com/open_api/v1.3/pixel/track/`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Access-Token": accessToken,
        },
        body: JSON.stringify(payload),
      }
    );
    return await res.json();
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

// Send Snapchat CAPI event
async function sendSnapchatCapi(params: {
  eventName: string;
  eventId: string;
  pixelId: string;
  accessToken: string;
  email?: string;
  phone?: string;
  scCid?: string;
  value?: number;
  currency?: string;
  itemIds?: string[];
  description?: string;
  numberItems?: number;
}) {
  const { pixelId, accessToken, ...rest } = params;
  if (!pixelId || !accessToken) return { success: false, error: "Missing credentials" };

  const userData: Record<string, string> = {};
  if (rest.email) {
    const hash = await sha256Hash(rest.email);
    userData.email = hash;
    userData.hashed_email = hash;
  }
  if (rest.phone) {
    const cleanPhone = rest.phone.replace(/\D/g, "");
    const hash = await sha256Hash("+" + cleanPhone);
    userData.phone_number = hash;
  }
  if (rest.scCid) userData.sc_cid = rest.scCid;

  const snapEventNames: Record<string, string> = {
    PageView: "PAGE_VIEW",
    ViewContent: "VIEW_CONTENT",
    AddToCart: "ADD_CART",
    InitiateCheckout: "START_CHECKOUT",
    Purchase: "PURCHASE",
    Search: "SEARCH",
    AddPaymentInfo: "ADD_BILLING",
    Lead: "SIGN_UP",
  };

  const payload = {
    pixel_id: pixelId,
    timestamp: new Date().toISOString(),
    event_type: snapEventNames[rest.eventName] ?? "CUSTOM_EVENT_1",
    event_conversion_type: "WEB",
    event_id: rest.eventId,
    user_data: userData,
    params: {
      value: rest.value,
      currency: rest.currency ?? "SAR",
      ...(rest.itemIds ? { item_ids: JSON.stringify(rest.itemIds) } : {}),
      ...(rest.numberItems ? { number_items: rest.numberItems } : {}),
      description: rest.description ?? rest.eventName,
    },
  };

  try {
    const res = await fetch(
      `https://tr.snapchat.com/v2/conversion`,
      {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${accessToken}`,
        },
        body: JSON.stringify(payload),
      }
    );
    return await res.json();
  } catch (e) {
    return { success: false, error: String(e) };
  }
}

// ─── Router ─────────────────────────────────────────────────────────────────

export const pixelRouter = createRouter({
  // Server-side CAPI event
  sendCapi: publicQuery
    .input(
      z.object({
        platform: z.enum(["facebook", "tiktok", "snapchat"]),
        eventName: z.string(),
        eventId: z.string(),
        email: z.string().optional(),
        phone: z.string().optional(),
        value: z.number().optional(),
        currency: z.string().default("SAR"),
        contentIds: z.array(z.string()).optional(),
        contentName: z.string().optional(),
        contentType: z.string().optional(),
        numItems: z.number().optional(),
        // Platform-specific IDs
        fbp: z.string().optional(),
        fbc: z.string().optional(),
        ttp: z.string().optional(),
        scCid: z.string().optional(),
      })
    )
    .mutation(async ({ input }) => {
      const db = getDb();

      // Get credentials from env
      const pixelId =
        input.platform === "facebook"
          ? process.env.FB_PIXEL_ID
          : input.platform === "tiktok"
            ? process.env.TT_PIXEL_ID
            : process.env.SC_PIXEL_ID;

      const accessToken =
        input.platform === "facebook"
          ? process.env.FB_CAPI_TOKEN
          : input.platform === "tiktok"
            ? process.env.TT_CAPI_TOKEN
            : process.env.SC_CAPI_TOKEN;

      if (!pixelId || !accessToken) {
        return { success: false, error: `Missing ${input.platform} credentials` };
      }

      let result: Record<string, unknown> = {};
      if (input.platform === "facebook") {
        result = (await sendFacebookCapi({
          pixelId,
          accessToken,
          eventName: input.eventName,
          eventId: input.eventId,
          email: input.email,
          phone: input.phone,
          fbp: input.fbp,
          fbc: input.fbc,
          value: input.value,
          currency: input.currency,
          contentIds: input.contentIds,
          contentName: input.contentName,
          contentType: input.contentType,
          numItems: input.numItems,
        })) as Record<string, unknown>;
      } else if (input.platform === "tiktok") {
        result = (await sendTikTokCapi({
          pixelId,
          accessToken,
          eventName: input.eventName,
          eventId: input.eventId,
          email: input.email,
          phone: input.phone,
          ttp: input.ttp,
          value: input.value,
          currency: input.currency,
          contentIds: input.contentIds,
          contentName: input.contentName,
          contentType: input.contentType,
        })) as Record<string, unknown>;
      } else {
        result = (await sendSnapchatCapi({
          pixelId,
          accessToken,
          eventName: input.eventName,
          eventId: input.eventId,
          email: input.email,
          phone: input.phone,
          scCid: input.scCid,
          value: input.value,
          currency: input.currency,
          itemIds: input.contentIds,
          description: input.contentName,
          numberItems: input.numItems,
        })) as Record<string, unknown>;
      }

      // Log event
      await db.insert(pixelEvents).values({
        eventName: input.eventName,
        platform: input.platform,
        eventId: input.eventId,
        payload: result as Record<string, unknown>,
        status: result.error ? "failed" : "success",
      });

      return result;
    }),
});
