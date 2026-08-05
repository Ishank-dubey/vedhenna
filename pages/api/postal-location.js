const POSTAL_LOOKUP_URL = 'https://api.postalpincode.in/pincode';

export default async function handler(req, res) {
  if (req.method !== 'GET') {
    res.setHeader('Allow', 'GET');
    return res.status(405).json({ message: 'Method not allowed.' });
  }

  const postalCode = String(req.query.postalCode || '').trim();

  if (!/^[1-9][0-9]{5}$/.test(postalCode)) {
    return res.status(400).json({ message: 'Please enter a valid 6-digit Indian PIN code.' });
  }

  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 5000);

  try {
    const response = await fetch(`${POSTAL_LOOKUP_URL}/${postalCode}`, {
      signal: controller.signal
    });

    if (!response.ok) {
      throw new Error(`Postal lookup returned ${response.status}.`);
    }

    const result = await response.json();
    const postalResult = Array.isArray(result) ? result[0] : null;
    const postOffices = Array.isArray(postalResult?.PostOffice) ? postalResult.PostOffice : [];

    if (postalResult?.Status !== 'Success' || !postOffices.length) {
      return res.status(404).json({ message: 'No postal location was found for this PIN code.' });
    }

    const firstPostOffice = postOffices[0];
    const suggestions = [...new Set([
      firstPostOffice.District,
      ...postOffices.map((postOffice) => postOffice.Name)
    ].map((value) => String(value || '').trim()).filter(Boolean))];

    res.setHeader('Cache-Control', 'public, s-maxage=86400, stale-while-revalidate=604800');
    return res.status(200).json({
      city: String(firstPostOffice.District || '').trim(),
      state: String(firstPostOffice.State || '').trim(),
      suggestions
    });
  } catch (error) {
    console.warn('Indian postal lookup failed.', error.message);
    return res.status(503).json({ message: 'Postal lookup is temporarily unavailable.' });
  } finally {
    clearTimeout(timeout);
  }
}

