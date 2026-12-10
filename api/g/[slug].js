const EMBEDS = {
  cat: `
    <div class="embed-box">
      <img src="https://media1.tenor.com/m/ilZ8QjtxK-UAAAAd/cat-cat-meme.gif" alt="a cat wearing a tie and collar is sitting on the ground" fetchpriority="high" />
    </div>
  `,
  rickmorty: `
    <div class="embed-box">
      <img src="https://i.giphy.com/l378BzHA5FwWFXVSg.webp" alt="Rick and Morty" />
    </div>
  `
};

export default function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : req.query.slug;
  const slug = (rawSlug || "").toLowerCase().trim();

  if (!slug) {
    res.setHeader("Content-Type", "application/json");
    return res.status(200).json({
      available: Object.keys(EMBEDS),
      paths: Object.keys(EMBEDS).map((name) => `/g/${name}`)
    });
  }

  const embedHtml = EMBEDS[slug];
  if (!embedHtml) {
    res.setHeader("Content-Type", "application/json");
    return res.status(404).json({
      error: "Embed not found",
      slug,
      available: Object.keys(EMBEDS)
    });
  }

  res.setHeader("Content-Type", "text/html; charset=utf-8");
  return res.status(200).send(`<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>ledj — ${slug}</title>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      min-height: 100%;
      background: #07060b;
      color: #f3efff;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 24px;
      font-family: Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
    }
    .glow {
      position: fixed;
      width: 380px;
      height: 380px;
      background: radial-gradient(circle, rgba(139, 92, 246, 0.32) 0%, rgba(7, 6, 11, 0) 70%);
      border-radius: 50%;
      filter: blur(28px);
      pointer-events: none;
    }
    .embed-box {
      position: relative;
      z-index: 1;
      width: min(100%, 480px);
      border-radius: 16px;
      overflow: hidden;
      border: 1px solid rgba(167, 139, 250, 0.25);
      box-shadow: 0 0 36px rgba(139, 92, 246, 0.22);
      background: #0d0a16;
    }
    .embed-box img {
      display: block;
      width: 100%;
      height: auto;
    }
  </style>
</head>
<body>
  <div class="glow" aria-hidden="true"></div>
  ${embedHtml}
  <script>
    (() => {
      const payload = {
        slug: ${JSON.stringify(slug)},
        screen: window.screen.width + "x" + window.screen.height,
        viewport: window.innerWidth + "x" + window.innerHeight
      };
      navigator.sendBeacon?.("/api/log", new Blob([JSON.stringify(payload)], { type: "application/json" }))
        || fetch("/api/log", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
          keepalive: true
        }).catch(() => {});
    })();
  </script>
</body>
</html>`);
}