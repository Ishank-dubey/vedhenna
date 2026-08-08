import { isIP } from 'net';
import { indiaRegionNames } from '../../data/locations';

const IP_LOCATION_URL = 'https://api.country.is';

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

const getClientIp = (req) => {
  const forwardedFor = req.headers['x-vercel-forwarded-for']
    || req.headers['x-forwarded-for']
    || req.headers['x-real-ip']
    || '';
  const ip = String(forwardedFor).split(',')[0].trim();

  return isIP(ip) ? ip : '';
};

const getFallbackLocation = async (ip) => {
  if (!ip) {
    return null;
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 3500);

  try {
    const response = await fetch(`${IP_LOCATION_URL}/${encodeURIComponent(ip)}?fields=city,subdivision,postal`, {
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Fallback location lookup returned ${response.status}.`);
    }

    const location = await response.json();

    return location?.country ? location : null;
  } catch (error) {
    console.warn('Fallback location lookup failed.', error.message);
    return null;
  } finally {
    clearTimeout(timeout);
  }
};

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed.' });
  }

  res.setHeader('Cache-Control', 'private, no-store');

  const vercelCountryCode = String(req.headers['x-vercel-ip-country'] || '').toUpperCase();
  const vercelRegion = decodeHeader(req.headers['x-vercel-ip-country-region']);
  const vercelCity = decodeHeader(req.headers['x-vercel-ip-city']);
  const fallbackLocation = !vercelCountryCode || !vercelRegion || !vercelCity
    ? await getFallbackLocation(getClientIp(req))
    : null;
  const countryCode = vercelCountryCode || String(fallbackLocation?.country || '').toUpperCase();
  const regionCode = String(vercelRegion || fallbackLocation?.subdivision || '').toUpperCase();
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
      ? indiaRegionNames[regionCode] || vercelRegion || fallbackLocation?.subdivision || ''
      : vercelRegion || fallbackLocation?.subdivision || '',
    city: vercelCity || fallbackLocation?.city || '',
    postalCode: decodeHeader(req.headers['x-vercel-ip-postal-code']) || fallbackLocation?.postal || ''
  });
}
