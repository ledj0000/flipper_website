const RANDOM_GIFS = [
  "https://media0.giphy.com/media/v1.Y2lkPTc5MGI3NjExb2hkdWVtb2I2eGMxZXI3enhraTJ6MmlndHJsbDRzeHJrOXZjM2JuYiZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/l378BzHA5FwWFXVSg/giphy.gif",
  "https://media2.giphy.com/media/Plgnjd2x8jsGFyzj6S/giphy.gif",
  "https://media1.giphy.com/media/v1.Y2lkPTc5MGI3NjExZnByYjRiaWNoaXZ3b2hueG1pcTJyNWd2Y2ZuZXYycmFwMmJkeTdiaSZlcD12MV9pbnRlcm5hbF9naWZfYnlfaWQmY3Q9Zw/QVhHtKMbPZAzoKLUG2/giphy.gif",
  "https://media.giphy.com/media/4gxHhtsfvHO3wBF6Q7/giphy.gif",
  "https://media.giphy.com/media/JTa7LMZnXcrF0oyMxo/giphy.gif",
  "https://media.giphy.com/media/ssYuHGAAz8FMrFF0JN/giphy.gif",
  "https://media.giphy.com/media/jnJFg49VRQzNrH3Xvf/giphy.gif",
  "https://media.giphy.com/media/ZBEultwja5LCCARqHv/giphy.gif"
];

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

  const slug = bodyData.slug || req.query.slug || "unknown";
  const screen = bodyData.screen || "n/a";
  const viewport = bodyData.viewport || "n/a";
  const userAgent = req.headers["user-agent"] || "unknown";
  const timestamp = new Date().toISOString();

  const entry = {
    timestamp,
    ip,
    slug,
    screen,
    viewport,
    userAgent
  };

  console.log("GIF_VISIT_LOG", JSON.stringify(entry));

  const webhookUrl = process.env.DISCORD_WEBHOOK_URL;
  if (webhookUrl) {
    const randomGif = RANDOM_GIFS[Math.floor(Math.random() * RANDOM_GIFS.length)];

    const payload = {
      username: "ledj telemetry",
      embeds: [
        {
          title: `Endpoint Hit — /g/${slug}`,
          color: 0x8b5cf6,
          fields: [
            { name: "IP Address", value: `\`${ip}\``, inline: true },
            { name: "Screen", value: `\`${screen}\``, inline: true },
            { name: "Viewport", value: `\`${viewport}\``, inline: true },
            { name: "User-Agent", value: `\`${userAgent.slice(0, 1020)}\``, inline: false }
          ],
          image: {
            url: randomGif
          },
          footer: {
            text: "ledj • flipperwebsite.vercel.app"
          },
          timestamp
        }
      ]
    };

    await fetch(webhookUrl, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    }).catch(() => {});
  }

  return res.status(200).json({ ok: true });
}