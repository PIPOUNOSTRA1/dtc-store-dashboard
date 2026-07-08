import { useCallback, useRef } from "react";
import { trpc } from "@/providers/trpc";
import { nanoid } from "nanoid";

// ─── Pixel Configuration ────────────────────────────────────────────────────

const PIXEL_IDs = {
  facebook: import.meta.env.VITE_FB_PIXEL_ID ?? "",
  tiktok: import.meta.env.VITE_TT_PIXEL_ID ?? "",
  snapchat: import.meta.env.VITE_SC_PIXEL_ID ?? "",
};

// ─── Generate unique event ID for deduplication ─────────────────────────────

function generateEventId(platform: string, event: string): string {
  return `${platform}-${event}-${nanoid(8)}`;
}

// ─── Deferred script loader ─────────────────────────────────────────────────

const loadedScripts = new Set<string>();

function loadScript(src: string, id: string): Promise<void> {
  return new Promise((resolve) => {
    if (loadedScripts.has(id) || document.getElementById(id)) {
      resolve();
      return;
    }
    const script = document.createElement("script");
    script.id = id;
    script.src = src;
    script.async = true;
    script.defer = true;
    script.onload = () => {
      loadedScripts.add(id);
      resolve();
    };
    script.onerror = () => resolve();
    document.head.appendChild(script);
  });
}

// ─── Deferred pixel initialization ──────────────────────────────────────────

let pixelsInitialized = false;

export function initPixels() {
  if (pixelsInitialized) return;
  if (typeof window === "undefined") return;
  pixelsInitialized = true;

  // Defer pixel loading by 3 seconds for performance
  setTimeout(() => {
    // ─── Facebook Pixel ─────────────────────────────────────────────────────
    if (PIXEL_IDs.facebook) {
      loadScript(
        `https://connect.facebook.net/en_US/fbevents.js`,
        "fb-pixel-script"
      ).then(() => {
        const fbq = (window as any).fbq;
        if (fbq) {
          fbq("init", PIXEL_IDs.facebook);
          fbq("track", "PageView");
        }
      });
    }

    // ─── TikTok Pixel ───────────────────────────────────────────────────────
    if (PIXEL_IDs.tiktok) {
      loadScript(
        `https://analytics.tiktok.com/i18n/pixel/sdk.js?sdkid=${PIXEL_IDs.tiktok}`,
        "tt-pixel-script"
      );
    }

    // ─── Snapchat Pixel ─────────────────────────────────────────────────────
    if (PIXEL_IDs.snapchat) {
      const snapScript = document.createElement("script");
      snapScript.id = "sc-pixel-script";
      snapScript.text = `
        (function(e,t,n){if(e.snaptr)return;var a=e.snaptr=function()
        {a.handleRequest?a.handleRequest.apply(a,arguments):a.queue.push(arguments)};
        a.queue=[];var s='script';var r=t.createElement(s);r.async=!0;
        r.src=n;var u=t.getElementsByTagName(s)[0];
        u.parentNode.insertBefore(r,u);})(window,document,'https://sc-static.net/scevent.min.js');
        snaptr('init','${PIXEL_IDs.snapchat}');
        snaptr('track','PAGE_VIEW');
      `;
      document.head.appendChild(snapScript);
      loadedScripts.add("sc-pixel-script");
    }
  }, 3000);
}

// ─── Use Pixel Tracking Hook ────────────────────────────────────────────────

export function usePixelTracking() {
  const sendCapi = trpc.pixel.sendCapi.useMutation();
  const eventIdsRef = useRef<Map<string, string>>(new Map());

  // Track PageView
  const trackPageView = useCallback(() => {
    if (typeof window === "undefined") return;

    const fbEventId = generateEventId("fb", "PageView");
    const ttEventId = generateEventId("tt", "PageView");
    const scEventId = generateEventId("sc", "PageView");

    eventIdsRef.current.set("fb-PageView", fbEventId);
    eventIdsRef.current.set("tt-PageView", ttEventId);
    eventIdsRef.current.set("sc-PageView", scEventId);

    // Web pixels
    setTimeout(() => {
      const fbq = (window as any).fbq;
      const ttq = (window as any).ttq;
      const snaptr = (window as any).snaptr;

      if (fbq) fbq("track", "PageView", {}, { eventID: fbEventId });
      if (ttq) ttq.track("PageView", {}, { event_id: ttEventId });
      if (snaptr) snaptr("track", "PAGE_VIEW", { event_id: scEventId });
    }, 3500);
  }, []);

  // Track ViewContent
  const trackViewContent = useCallback(
    (params: {
      contentId: string;
      contentName: string;
      contentType?: string;
      value?: number;
      currency?: string;
      email?: string;
      phone?: string;
    }) => {
      if (typeof window === "undefined") return;

      const fbEventId = generateEventId("fb", "ViewContent");
      const ttEventId = generateEventId("tt", "ViewContent");
      const scEventId = generateEventId("sc", "ViewContent");

      setTimeout(() => {
        const fbq = (window as any).fbq;
        const ttq = (window as any).ttq;
        const snaptr = (window as any).snaptr;

        const fbPayload = {
          content_ids: [params.contentId],
          content_name: params.contentName,
          content_type: params.contentType ?? "product",
          value: params.value,
          currency: params.currency ?? "SAR",
        };

        if (fbq)
          fbq("track", "ViewContent", fbPayload, { eventID: fbEventId });
        if (ttq)
          ttq.track(
            "ViewContent",
            {
              content_id: params.contentId,
              content_name: params.contentName,
              content_type: params.contentType ?? "product",
              value: params.value,
              currency: params.currency ?? "SAR",
            },
            { event_id: ttEventId }
          );
        if (snaptr)
          snaptr("track", "VIEW_CONTENT", {
            item_ids: JSON.stringify([params.contentId]),
            description: params.contentName,
            event_id: scEventId,
          });

        // Server-side CAPI
        sendCapi.mutate({
          platform: "facebook",
          eventName: "ViewContent",
          eventId: fbEventId,
          email: params.email,
          phone: params.phone,
          value: params.value,
          currency: params.currency ?? "SAR",
          contentIds: [params.contentId],
          contentName: params.contentName,
          contentType: params.contentType ?? "product",
        });
      }, 3500);
    },
    [sendCapi]
  );

  // Track AddToCart
  const trackAddToCart = useCallback(
    (params: {
      contentId: string;
      contentName: string;
      value: number;
      quantity?: number;
      currency?: string;
      email?: string;
      phone?: string;
    }) => {
      if (typeof window === "undefined") return;

      const fbEventId = generateEventId("fb", "AddToCart");
      const ttEventId = generateEventId("tt", "AddToCart");
      const scEventId = generateEventId("sc", "AddToCart");

      setTimeout(() => {
        const fbq = (window as any).fbq;
        const ttq = (window as any).ttq;
        const snaptr = (window as any).snaptr;

        if (fbq)
          fbq(
            "track",
            "AddToCart",
            {
              content_ids: [params.contentId],
              content_name: params.contentName,
              content_type: "product",
              value: params.value,
              currency: params.currency ?? "SAR",
              num_items: params.quantity ?? 1,
            },
            { eventID: fbEventId }
          );
        if (ttq)
          ttq.track(
            "AddToCart",
            {
              content_id: params.contentId,
              content_name: params.contentName,
              content_type: "product",
              value: params.value,
              currency: params.currency ?? "SAR",
              quantity: params.quantity ?? 1,
            },
            { event_id: ttEventId }
          );
        if (snaptr)
          snaptr("track", "ADD_CART", {
            item_ids: JSON.stringify([params.contentId]),
            description: params.contentName,
            number_items: params.quantity ?? 1,
            event_id: scEventId,
          });

        sendCapi.mutate({
          platform: "facebook",
          eventName: "AddToCart",
          eventId: fbEventId,
          email: params.email,
          phone: params.phone,
          value: params.value,
          currency: params.currency ?? "SAR",
          contentIds: [params.contentId],
          contentName: params.contentName,
          numItems: params.quantity ?? 1,
        });
      }, 3500);
    },
    [sendCapi]
  );

  // Track InitiateCheckout
  const trackInitiateCheckout = useCallback(
    (params: {
      contentIds: string[];
      value: number;
      numItems: number;
      currency?: string;
      email?: string;
      phone?: string;
    }) => {
      if (typeof window === "undefined") return;

      const fbEventId = generateEventId("fb", "InitiateCheckout");
      const ttEventId = generateEventId("tt", "InitiateCheckout");
      const scEventId = generateEventId("sc", "InitiateCheckout");

      setTimeout(() => {
        const fbq = (window as any).fbq;
        const ttq = (window as any).ttq;
        const snaptr = (window as any).snaptr;

        if (fbq)
          fbq(
            "track",
            "InitiateCheckout",
            {
              content_ids: params.contentIds,
              content_type: "product",
              value: params.value,
              currency: params.currency ?? "SAR",
              num_items: params.numItems,
            },
            { eventID: fbEventId }
          );
        if (ttq)
          ttq.track(
            "InitiateCheckout",
            {
              content_ids: params.contentIds,
              content_type: "product",
              value: params.value,
              currency: params.currency ?? "SAR",
            },
            { event_id: ttEventId }
          );
        if (snaptr)
          snaptr("track", "START_CHECKOUT", {
            item_ids: JSON.stringify(params.contentIds),
            number_items: params.numItems,
            event_id: scEventId,
          });

        sendCapi.mutate({
          platform: "facebook",
          eventName: "InitiateCheckout",
          eventId: fbEventId,
          email: params.email,
          phone: params.phone,
          value: params.value,
          currency: params.currency ?? "SAR",
          contentIds: params.contentIds,
          numItems: params.numItems,
        });
      }, 3500);
    },
    [sendCapi]
  );

  // Track Purchase
  const trackPurchase = useCallback(
    (params: {
      contentIds: string[];
      contentNames?: string[];
      value: number;
      numItems: number;
      orderId: string;
      currency?: string;
      email?: string;
      phone?: string;
    }) => {
      if (typeof window === "undefined") return;

      const fbEventId = generateEventId("fb", "Purchase");
      const ttEventId = generateEventId("tt", "Purchase");
      const scEventId = generateEventId("sc", "Purchase");

      setTimeout(() => {
        const fbq = (window as any).fbq;
        const ttq = (window as any).ttq;
        const snaptr = (window as any).snaptr;

        if (fbq)
          fbq(
            "track",
            "Purchase",
            {
              content_ids: params.contentIds,
              content_type: "product",
              value: params.value,
              currency: params.currency ?? "SAR",
              num_items: params.numItems,
              order_id: params.orderId,
            },
            { eventID: fbEventId }
          );
        if (ttq)
          ttq.track(
            "Purchase",
            {
              content_ids: params.contentIds,
              content_type: "product",
              value: params.value,
              currency: params.currency ?? "SAR",
              order_id: params.orderId,
            },
            { event_id: ttEventId }
          );
        if (snaptr)
          snaptr("track", "PURCHASE", {
            item_ids: JSON.stringify(params.contentIds),
            number_items: params.numItems,
            description: params.contentNames?.join(", ") ?? "",
            event_id: scEventId,
          });

        sendCapi.mutate({
          platform: "facebook",
          eventName: "Purchase",
          eventId: fbEventId,
          email: params.email,
          phone: params.phone,
          value: params.value,
          currency: params.currency ?? "SAR",
          contentIds: params.contentIds,
          contentName: params.contentNames?.join(", ") ?? "",
          numItems: params.numItems,
        });
      }, 3500);

      return { fbEventId, ttEventId, scEventId };
    },
    [sendCapi]
  );

  return {
    trackPageView,
    trackViewContent,
    trackAddToCart,
    trackInitiateCheckout,
    trackPurchase,
  };
}
