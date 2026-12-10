export default async function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const forwardedFor = req.headers["x-forwarded-for"];
  const ip =
    (Array.isArray(forwardedFor) ? forwardedFor[0] : forwardedFor)?.split(",")[0]?.trim() ||
    req.headers["x-real-ip"] ||
    req.socket?.remoteAddress ||
    "unknown";

  let bodyData = {};
  if (req.method === "POST") {
    try {
      bodyData = typeof req.body === "string" ? JSON.parse(req.body) : (req.body || {});
    } catch {
      bodyData = {};
    }
  }

  const entry = {
    timestamp: new Date().toISOString(),
    ip,
    slug: bodyData.slug || req.query.slug || null,
    screen: bodyData.screen || null,
    viewport: bodyData.viewport || null,
    userAgent: req.headers["user-agent"] || "unknown"
  };

  console.log("GIF_VISIT_LOG", JSON.stringify(entry));

  // Optional: forward to a Discord webhook stored in Vercel Environment Variables
  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (webhookUrl) {
    const content = [
      `**Endpoint Hit:** \`/g/${entry.slug || "unknown"}\``,
      `**IP:** \`${entry.ip}\``,
      `**Screen:** \`${entry.screen || "n/a"}\` | **Viewport:** \`${entry.viewport || "n/a"}\``,
      `**User-Agent:** \`${entry.userAgent}\``
    ].join("\n");

    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ content })
    }).catch(() => {});
  }

  return res.status(200).json({ ok: true });
}