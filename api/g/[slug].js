const ITEMS = {
  cat: "https://tenor.com/view/cat-cat-meme-cat-with-tie-tie-cute-gif-9968291449138129893",
  rickmorty:
    "https://media1.giphy.com/media/l378BzHA5FwWFXVSg/giphy.gif?cid=6c09b952rptd4jpo1lw5o3wggcbiqz2w697kqxs0ilfbapt2&ep=v1_internal_gif_by_id&rid=giphy.gif&ct=g"
};

export default function handler(req, res) {
  if (req.method === "OPTIONS") {
    return res.status(200).end();
  }

  const rawSlug = Array.isArray(req.query.slug) ? req.query.slug[0] : req.query.slug;
  const slug = (rawSlug || "").toLowerCase().trim();

  if (!slug) {
    return res.status(200).json({
      available: Object.keys(ITEMS),
      usage: "/api/g/<name>"
    });
  }

  const target = ITEMS[slug];
  if (!target) {
    return res.status(404).json({
      error: "Not found",
      slug,
      available: Object.keys(ITEMS)
    });
  }

  return res.redirect(302, target);
}