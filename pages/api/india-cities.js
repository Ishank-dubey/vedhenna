import { indiaStates } from '../../data/locations';

const CITY_LOOKUP_URL = 'https://countriesnow.space/api/v0.1/countries/state/cities';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed.' });
  }

  const state = String(req.query.state || '').trim();

  if (!indiaStates.includes(state)) {
    return res.status(400).json({ message: 'Please select a valid Indian state or union territory.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(CITY_LOOKUP_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ country: 'India', state }),
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`City lookup returned ${response.status}.`);
    }

    const result = await response.json();
    const cities = Array.isArray(result.data)
      ? [...new Set(result.data.map((city) => String(city).trim()).filter(Boolean))]
        .sort((cityA, cityB) => cityA.localeCompare(cityB))
      : [];

    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({ cities });
  } catch (error) {
    console.warn('Indian city lookup failed.', error.message);
    res.setHeader('Cache-Control', 'public, s-maxage=300');
    return res.status(200).json({ cities: [] });
  } finally {
    clearTimeout(timeout);
  }
}

