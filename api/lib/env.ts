import "dotenv/config";

function required(name: string): string {
  const value = process.env[name];
  if (!value && process.env.NODE_ENV === "production") {
    throw new Error(`Missing required environment variable: ${name}`);
  }
  return value ?? "";
}

export const env = {
  // App
  appId: required("APP_ID"),
  appSecret: required("APP_SECRET"),
  isProduction: process.env.NODE_ENV === "production",

  // Database
  databaseUrl: required("DATABASE_URL"),

  // Kimi OAuth
  kimiAuthUrl: required("KIMI_AUTH_URL"),
  kimiOpenUrl: required("KIMI_OPEN_URL"),
  ownerUnionId: process.env.OWNER_UNION_ID ?? "",

  // Pixel IDs (Web Pixels)
  fbPixelId: process.env.FB_PIXEL_ID ?? "",
  ttPixelId: process.env.TT_PIXEL_ID ?? "",
  scPixelId: process.env.SC_PIXEL_ID ?? "",

  // CAPI Tokens (Server-Side)
  fbCapiToken: process.env.FB_CAPI_TOKEN ?? "",
  ttCapiToken: process.env.TT_CAPI_TOKEN ?? "",
  scCapiToken: process.env.SC_CAPI_TOKEN ?? "",

  // Google Sheets
  googleSheetsId: process.env.GOOGLE_SHEETS_ID ?? "",
  googleClientEmail: process.env.GOOGLE_CLIENT_EMAIL ?? "",
  googlePrivateKey: process.env.GOOGLE_PRIVATE_KEY ?? "",

  // App URL
  appUrl: process.env.APP_URL ?? "https://nawabeauty.shop",
  apiUrl: process.env.API_URL ?? "https://api.nawabeauty.shop",
};
