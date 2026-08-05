import { indiaRegionNames } from '../../data/locations';

const decodeHeader = (value) => {
  if (!value) {
    return '';
  }

  try {
    return decodeURIComponent(value);
  } catch {
    return value;
  }
};

export default function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed.' });
  }

  res.setHeader('Cache-Control', 'private, no-store');

  const countryCode = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
  const regionCode = String(req.headers['x-vercel-ip-country-region'] || '').toUpperCase();
  let country = 'India';

  if (countryCode) {
    try {
      country = new Intl.DisplayNames(['en'], { type: 'region' }).of(countryCode) || countryCode;
    } catch {
      country = countryCode;
    }
  }

  return res.status(200).json({
    country,
    state: countryCode === 'IN'
      ? indiaRegionNames[regionCode] || decodeHeader(req.headers['x-vercel-ip-country-region'])
      : decodeHeader(req.headers['x-vercel-ip-country-region']),
    city: decodeHeader(req.headers['x-vercel-ip-city']),
    postalCode: decodeHeader(req.headers['x-vercel-ip-postal-code'])
  });
}
