// GET /api/geocode?q=12 Main St, Smithtown
// Finds a place or address on Long Island with OpenStreetMap's Nominatim geocoder and returns
// { lat, lon, label, precision }. Runs on the server so the request can carry a proper
// User-Agent (Nominatim's usage policy requires one), and so answers are cached at Vercel's edge.
//
// Optional environment variable: CONTACT_EMAIL — put an address Nominatim can reach you at in the User-Agent.

const VIEWBOX = '-74.05,41.25,-71.80,40.50'; // west, north, east, south: eastern Queens to Montauk

export default async function handler(req, res) {
  const q = String((req.query && req.query.q) || '').trim().slice(0, 200);
  if (q.length < 2) return res.status(400).json({ error: 'missing q' });

  const url = new URL('https://nominatim.openstreetmap.org/search');
  url.search = new URLSearchParams({
    q, format: 'jsonv2', addressdetails: '1', limit: '1',
    countrycodes: 'us', viewbox: VIEWBOX, bounded: '1',
  }).toString();

  let r;
  try {
    r = await fetch(url, {
      headers: {
        'User-Agent': `long-island-by-road/1.0 (${process.env.CONTACT_EMAIL || 'no contact set'})`,
        'Accept-Language': 'en',
      },
    });
  } catch {
    return res.status(502).json({ error: 'geocoder unreachable' });
  }
  if (r.status === 429) return res.status(429).json({ error: 'rate_limited' });
  if (!r.ok) return res.status(502).json({ error: 'geocoder error' });

  const hits = await r.json();
  if (!Array.isArray(hits) || !hits.length) {
    res.setHeader('Cache-Control', 's-maxage=86400');
    return res.status(404).json({ error: 'notfound' });
  }

  const hit = hits[0];
  const a = hit.address || {};
  const town = a.village || a.town || a.hamlet || a.city || a.suburb || a.county || '';
  const street = [a.house_number, a.road].filter(Boolean).join(' ');
  const label = [...new Set([street || hit.name || '', town].filter(Boolean))].join(', ') || hit.display_name;

  res.setHeader('Cache-Control', 's-maxage=2592000, stale-while-revalidate=86400');
  return res.status(200).json({
    lat: Number(hit.lat),
    lon: Number(hit.lon),
    label,
    precision: a.house_number ? 'address' : a.road ? 'street' : 'town',
  });
}
