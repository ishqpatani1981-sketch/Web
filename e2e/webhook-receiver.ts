import { createHmac, timingSafeEqual } from "node:crypto";
import { createServer, type Server } from "node:http";

/** Where the development server sends enquiries during the delivery tests (see playwright.config.ts). */
export const HOOK_PORT = 4010;
export const HOOK_SECRET = "e2e-test-secret";

export type Delivery = {
  signatureValid: boolean;
  contentType: string | undefined;
  userAgent: string | undefined;
  body: {
    type: string;
    reference: string;
    route: string;
    enquiry: Record<string, string | undefined>;
    property: { id: string; url: string; price: string } | null;
  };
};

/**
 * A local stand-in for a CRM or Zapier webhook: it records each delivery, checks its HMAC
 * signature, and answers 200 (or 500 while `failing` is set).
 */
export async function startWebhookReceiver() {
  const deliveries: Delivery[] = [];
  const state = { failing: false };
  const server: Server = createServer((req, res) => {
    if (req.method !== "POST" || req.url !== "/hook") {
      res.statusCode = 404;
      res.end();
      return;
    }
    const chunks: Buffer[] = [];
    req.on("data", (chunk: Buffer) => chunks.push(chunk));
    req.on("end", () => {
      const raw = Buffer.concat(chunks);
      const signature = String(req.headers["x-signature-sha256"] ?? "");
      const expected = createHmac("sha256", HOOK_SECRET).update(raw).digest("hex");
      deliveries.push({
        signatureValid: signature.length === expected.length && timingSafeEqual(Buffer.from(signature), Buffer.from(expected)),
        contentType: req.headers["content-type"],
        userAgent: req.headers["user-agent"],
        body: JSON.parse(raw.toString("utf8")),
      });
      res.statusCode = state.failing ? 500 : 200;
      res.end(state.failing ? "failing on purpose" : "ok");
    });
  });
  await new Promise<void>((resolve) => server.listen(HOOK_PORT, "127.0.0.1", resolve));
  return {
    deliveries,
    state,
    last: () => deliveries.at(-1),
    close: () => new Promise<void>((resolve) => server.close(() => resolve())),
  };
}
