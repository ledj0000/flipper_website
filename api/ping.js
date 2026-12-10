export default function handler(req, res) {
  if (req.method === 'OPTIONS') {
    return res.status(200).end();
  }

  return res.status(200).json({
    status: 'online',
    host: 'ledj',
    method: req.method,
    timestamp: new Date().toISOString()
  });
}