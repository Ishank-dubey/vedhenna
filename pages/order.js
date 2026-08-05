import Head from 'next/head';
import { useEffect, useMemo, useState } from 'react';
import { useRouter } from 'next/router';
import SiteFooter from '../components/SiteFooter';
import { getProductQuantityPayload, trackEvent } from '../data/analytics';
import { countries, indiaStates } from '../data/locations';
import { defaultProduct, getProductBySlug, products } from '../data/products';
import { siteUrl, socialImageMeta } from '../data/seo';

const business = {
  phone: '+91 98286 08796',
  whatsappNumber: '919828608796',
  email: 'preetisharma.0613@gmail.com'
};

const isLikelyMobileDevice = () => {
  if (typeof navigator === 'undefined') {
    return false;
  }

  return /Android|iPhone|iPad|iPod|IEMobile|Opera Mini/i.test(navigator.userAgent);
};

const getInitialQuantities = (selectedSlug = defaultProduct.slug) =>
  products.reduce((quantities, product) => ({
    ...quantities,
    [product.slug]: product.slug === selectedSlug ? 1 : 0
  }), {});

const scrollToOrderForm = (behavior = 'smooth') => {
  const form = document.getElementById('order-form');

  if (!form) {
    return;
  }

  const headerHeight = document.querySelector('.site-header')?.offsetHeight || 0;
  const formTop = form.getBoundingClientRect().top + window.scrollY;

  window.scrollTo({
    top: Math.max(0, formTop - headerHeight - 24),
    behavior
  });
};

export default function OrderPage() {
  const router = useRouter();
  const [quantities, setQuantities] = useState(() => getInitialQuantities());
  const [formStatus, setFormStatus] = useState('');
  const [formError, setFormError] = useState('');
  const [fallbackEmailLink, setFallbackEmailLink] = useState('');
  const [showMobileFallback, setShowMobileFallback] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [citySuggestions, setCitySuggestions] = useState([]);
  const [postalSuggestions, setPostalSuggestions] = useState([]);
  const [deliveryLocation, setDeliveryLocation] = useState({
    country: 'India',
    state: '',
    city: '',
    postalCode: ''
  });
  const isIndiaDelivery = deliveryLocation.country.trim().toLowerCase() === 'india';

  useEffect(() => {
    if (!isIndiaDelivery || !indiaStates.includes(deliveryLocation.state)) {
      setCitySuggestions([]);
      return;
    }

    const controller = new AbortController();
    const query = new URLSearchParams({ state: deliveryLocation.state });

    fetch(`/api/india-cities?${query}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((result) => setCitySuggestions(Array.isArray(result?.cities) ? result.cities : []))
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setCitySuggestions([]);
        }
      });

    return () => controller.abort();
  }, [deliveryLocation.state, isIndiaDelivery]);

  useEffect(() => {
    if (!isIndiaDelivery || !/^[1-9][0-9]{5}$/.test(deliveryLocation.postalCode)) {
      setPostalSuggestions([]);
      return;
    }

    const controller = new AbortController();
    const query = new URLSearchParams({ postalCode: deliveryLocation.postalCode });

    fetch(`/api/postal-location?${query}`, { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((location) => {
        if (!location) {
          setPostalSuggestions([]);
          return;
        }

        setPostalSuggestions(Array.isArray(location.suggestions) ? location.suggestions : []);
        setDeliveryLocation((currentLocation) => ({
          ...currentLocation,
          state: location.state || currentLocation.state,
          city: currentLocation.city || location.city || ''
        }));
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          setPostalSuggestions([]);
        }
      });

    return () => controller.abort();
  }, [deliveryLocation.postalCode, isIndiaDelivery]);

  const availableCitySuggestions = useMemo(
    () => [...new Set([...postalSuggestions, ...citySuggestions])],
    [citySuggestions, postalSuggestions]
  );

  useEffect(() => {
    const controller = new AbortController();

    fetch('/api/location', { signal: controller.signal })
      .then((response) => (response.ok ? response.json() : null))
      .then((location) => {
        if (!location) {
          return;
        }

        setDeliveryLocation((currentLocation) => ({
          country: location.country || currentLocation.country,
          state: currentLocation.state || location.state,
          city: currentLocation.city || location.city,
          postalCode: currentLocation.postalCode || location.postalCode
        }));
      })
      .catch((error) => {
        if (error.name !== 'AbortError') {
          console.warn('Could not suggest a delivery location.', error);
        }
      });

    return () => controller.abort();
  }, []);

  useEffect(() => {
    if (!router.isReady) {
      return;
    }

    const productFromQuery = getProductBySlug(router.query.product) || defaultProduct;
    setQuantities(getInitialQuantities(productFromQuery.slug));

    if (router.query.product) {
      const scrollDelays = [0, 160, 420, 800];
      const timers = scrollDelays.map((delay, index) =>
        window.setTimeout(() => scrollToOrderForm(index === 0 ? 'auto' : 'smooth'), delay)
      );

      return () => timers.forEach((timer) => window.clearTimeout(timer));
    }
  }, [router.isReady, router.query.product]);

  const selectedItems = useMemo(
    () => products
      .map((product) => ({
        ...product,
        quantity: quantities[product.slug] || 0
      }))
      .filter((product) => product.quantity > 0),
    [quantities]
  );

  const orderDetails = useMemo(() => {
    if (!selectedItems.length) {
      return 'Please select at least one Vedhenna product.';
    }

    return [
      'I want to order Vedhenna:',
      ...selectedItems.map((product) => `- ${product.name}: ${product.quantity}`),
      ''
    ].join('\n');
  }, [selectedItems]);

  const setProductQuantity = (slug, nextQuantity) => {
    const currentQuantity = quantities[slug] || 0;
    const normalizedQuantity = Math.max(0, nextQuantity);

    setQuantities((currentQuantities) => ({
      ...currentQuantities,
      [slug]: normalizedQuantity
    }));

    if (normalizedQuantity !== currentQuantity) {
      trackEvent('Order Quantity Changed', {
        product: slug,
        quantity: normalizedQuantity,
        action: normalizedQuantity > currentQuantity ? 'increase' : 'decrease'
      });
    }
  };

  const getContactEmailLink = ({ name, email, phone, address, country, state, city, postalCode, message }) => {
    const emailLines = [
      message,
      '',
      `Name: ${name}`,
      `Email: ${email}`
    ];

    if (phone) {
      emailLines.push(`Phone: ${phone}`);
    }

    emailLines.push(
      `Delivery address: ${address}`,
      `City: ${city}`,
      `State: ${state}`,
      `PIN code: ${postalCode}`,
      `Country: ${country}`
    );

    return `mailto:${business.email}?subject=${encodeURIComponent('Vedhenna order')}&body=${encodeURIComponent(emailLines.join('\n'))}`;
  };

  const getContactWhatsappLink = ({ name, email, phone, address, country, state, city, postalCode, message }) => {
    const whatsappLines = [
      message,
      '',
      `Name: ${name}`,
      `Email: ${email}`,
      `Delivery address: ${address}`,
      `City: ${city}`,
      `State: ${state}`,
      `PIN code: ${postalCode}`,
      `Country: ${country}`
    ];

    if (phone) {
      whatsappLines.push(`Phone: ${phone}`);
    }

    return `https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(whatsappLines.join('\n'))}`;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();

    if (!selectedItems.length) {
      trackEvent('Order Submit Blocked', {
        reason: 'no_products'
      });
      setFormError('Please select at least one Vedhenna product before placing the order.');
      return;
    }

    const form = event.currentTarget;
    const formData = new FormData(form);
    const name = formData.get('name');
    const email = formData.get('email');
    const phone = formData.get('phone');
    const address = formData.get('address');
    const country = formData.get('country');
    const state = formData.get('state');
    const city = formData.get('city');
    const postalCode = formData.get('postalCode');
    const summary = String(formData.get('message') || '').trim();
    const note = String(formData.get('note') || '').trim();

    if (!summary) {
      trackEvent('Order Submit Blocked', {
        reason: 'empty_summary'
      });
      setFormError('Please confirm the order summary before placing the order.');
      return;
    }

    const message = note ? `${summary}\n\nCustomer note:\n${note}` : summary;
    const contactDetails = { name, email, phone, address, country, state, city, postalCode, message };

    setFormError('');
    setShowMobileFallback(false);
    setIsSubmitting(true);
    trackEvent('Order Submit Started', getProductQuantityPayload(selectedItems));

    if (isLikelyMobileDevice()) {
      setFallbackEmailLink(getContactEmailLink(contactDetails));
      setFormStatus('If WhatsApp did not open, use Email or Call.');
      setShowMobileFallback(true);
      trackEvent('Order WhatsApp Opened', {
        ...getProductQuantityPayload(selectedItems),
        device: 'mobile'
      });
      window.open(getContactWhatsappLink(contactDetails), '_blank', 'noopener,noreferrer');
      setIsSubmitting(false);
      return;
    }

    setFormStatus('Sending your order...');

    try {
      const response = await fetch('/api/contact', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(contactDetails)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(result.message || 'Order could not be sent right now.');
      }

      setFormStatus('Order sent. We will get back soon.');
      trackEvent('Order Submit Success', getProductQuantityPayload(selectedItems));
      form.reset();
      setDeliveryLocation({ country: 'India', state: '', city: '', postalCode: '' });
    } catch (error) {
      setFormStatus('');
      setFallbackEmailLink(getContactEmailLink(contactDetails));
      trackEvent('Order Submit Failed', {
        ...getProductQuantityPayload(selectedItems),
        message: error.message
      });
      setFormError(`${error.message} You can still contact us by WhatsApp, phone, or email.`);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <>
      <Head>
        <title>Order Vedhenna Products | Natural Hair Care</title>
        <meta
          name="description"
          content="Select Vedhenna products, choose quantities, and start your natural hair care order."
        />
        <link rel="canonical" href={`${siteUrl}/order`} />
        <meta property="og:title" content="Order Vedhenna Products | Natural Hair Care" />
        <meta
          property="og:description"
          content="Select Vedhenna products, choose quantities, and start your natural hair care order."
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/order`} />
        <meta property="og:image" content={socialImageMeta.url} />
        <meta property="og:image:width" content={socialImageMeta.width} />
        <meta property="og:image:height" content={socialImageMeta.height} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={socialImageMeta.url} />
      </Head>

      <header className="site-header" aria-label="Primary navigation">
        <a className="brand" href="/" aria-label="Vedhenna home">
          <span>Vedhenna</span>
        </a>
        <nav>
          <a href="/products">Products</a>
          <a href="/#ingredients">Ingredients</a>
          <a href="/#reviews">Reviews</a>
          <a href="/how-to-apply">How to Apply</a>
          <a className="active" href="/order" aria-current="page">Order</a>
        </nav>
      </header>

      <main className="order-page">
        <section className="feedback-hero order-hero">
          <img className="apply-hero-image" src="/vedhenna-hero.jpg" alt="Vedhenna product order" width="1717" height="916" />
          <div className="hero-overlay" />
          <div className="apply-hero-content">
            <a href="/products">Back to products</a>
            <p className="eyebrow">Order Vedhenna</p>
            <h1>Select products and start your order.</h1>
            <p>
              Choose the products and quantities below. Your selected product details are added to the order message
              automatically.
            </p>
          </div>
        </section>

        <section className="order-builder" aria-label="Vedhenna order builder">
          <div className="order-products">
            <div className="section-heading compact">
              <p className="eyebrow">Products</p>
              <h2>Choose quantity.</h2>
            </div>
            <div className="order-product-list">
              {products.map((product) => (
                <article className="order-product-row" key={product.slug}>
                  <img src={product.image} alt={product.name} width="1717" height="916" />
                  <div>
                    <h3>{product.name}</h3>
                    <p>{product.summary}</p>
                    <span>{product.introductoryPrice} - {product.status}</span>
                  </div>
                  <div className="quantity-control" aria-label={`${product.name} quantity`}>
                    <button
                      type="button"
                      aria-label={`Decrease ${product.name}`}
                      onClick={() => setProductQuantity(product.slug, (quantities[product.slug] || 0) - 1)}
                    >
                      -
                    </button>
                    <strong>{quantities[product.slug] || 0}</strong>
                    <button
                      type="button"
                      aria-label={`Increase ${product.name}`}
                      onClick={() => setProductQuantity(product.slug, (quantities[product.slug] || 0) + 1)}
                    >
                      +
                    </button>
                  </div>
                </article>
              ))}
            </div>
          </div>

          <form
            className="contact-form order-form"
            id="order-form"
            name="order"
            onSubmit={handleSubmit}
          >
            <div className="order-summary-box">
              <p className="eyebrow">Order summary</p>
              <textarea
                className="order-summary-textarea"
                name="message"
                rows="6"
                value={orderDetails}
                readOnly
                required
              />
              <p>
                Delivery or transport fee may be added based on the address. We will confirm the final order details before
                processing.
              </p>
            </div>

            <label>
              Name
              <input type="text" name="name" placeholder="Your name" required />
            </label>
            <label>
              Email
              <input type="email" name="email" placeholder="you@example.com" required />
            </label>
            <label className="desktop-only-field">
              Phone <span className="optional-label">Optional</span>
              <input type="tel" name="phone" placeholder="+91 98765 43210" />
            </label>
            <label>
              Address
              <textarea name="address" rows="3" placeholder="Delivery address" required />
            </label>
            <div className="delivery-location-fields">
              <label>
                Country
                <input
                  type="text"
                  name="country"
                  list="country-options"
                  autoComplete="country-name"
                  value={deliveryLocation.country}
                  onChange={(event) => setDeliveryLocation((location) => {
                    const country = event.target.value;
                    const wasIndia = location.country.trim().toLowerCase() === 'india';
                    const willBeIndia = country.trim().toLowerCase() === 'india';

                    return {
                      ...location,
                      country,
                      state: wasIndia === willBeIndia ? location.state : '',
                      city: wasIndia === willBeIndia ? location.city : '',
                      postalCode: wasIndia === willBeIndia ? location.postalCode : ''
                    };
                  })}
                  required
                />
                <datalist id="country-options">
                  {countries.map((country) => (
                    <option value={country.name} key={country.code} />
                  ))}
                </datalist>
              </label>
              <label>
                State
                <input
                  type="text"
                  name="state"
                  list={isIndiaDelivery ? 'india-state-options' : undefined}
                  autoComplete="address-level1"
                  placeholder="State"
                  value={deliveryLocation.state}
                  onChange={(event) => {
                    const state = event.target.value;
                    setDeliveryLocation((location) => ({
                      ...location,
                      state,
                      city: state === location.state ? location.city : ''
                    }));
                  }}
                  required
                />
                {isIndiaDelivery ? (
                  <datalist id="india-state-options">
                    {indiaStates.map((state) => (
                      <option value={state} key={state} />
                    ))}
                  </datalist>
                ) : null}
              </label>
              <label>
                City
                <input
                  type="text"
                  name="city"
                  list={isIndiaDelivery && availableCitySuggestions.length ? 'india-city-options' : undefined}
                  autoComplete="address-level2"
                  placeholder="City"
                  value={deliveryLocation.city}
                  onChange={(event) => setDeliveryLocation((location) => ({
                    ...location,
                    city: event.target.value
                  }))}
                  required
                />
                {isIndiaDelivery && availableCitySuggestions.length ? (
                  <datalist id="india-city-options">
                    {availableCitySuggestions.map((city) => (
                      <option value={city} key={city} />
                    ))}
                  </datalist>
                ) : null}
              </label>
              <label>
                PIN / Postal code {!isIndiaDelivery ? <span className="optional-label">Optional</span> : null}
                <input
                  type="text"
                  name="postalCode"
                  autoComplete="postal-code"
                  inputMode={isIndiaDelivery ? 'numeric' : 'text'}
                  pattern={isIndiaDelivery ? '[1-9][0-9]{5}' : undefined}
                  maxLength={isIndiaDelivery ? 6 : 12}
                  placeholder={isIndiaDelivery ? '6-digit PIN code' : 'Postal code'}
                  value={deliveryLocation.postalCode}
                  onChange={(event) => setDeliveryLocation((location) => ({
                    ...location,
                    postalCode: isIndiaDelivery
                      ? event.target.value.replace(/\D/g, '').slice(0, 6)
                      : event.target.value.slice(0, 12)
                  }))}
                  required={isIndiaDelivery}
                />
              </label>
            </div>
            <label>
              Note <span className="optional-label">Optional</span>
              <textarea name="note" rows="4" placeholder="Any timing, delivery, or product note..." />
            </label>
            <button className="button primary" type="submit" disabled={isSubmitting}>
              {isSubmitting ? 'Sending...' : 'Place order'}
            </button>
            {formStatus ? (
              <p className={`form-status ${formStatus.includes('sent') ? 'success' : ''}`} role="status">
                {formStatus}
              </p>
            ) : null}
            {showMobileFallback ? (
              <div className="form-fallbacks mobile-fallback" aria-label="Contact fallback options">
                <a
                  href={fallbackEmailLink}
                  onClick={() => trackEvent('Order Fallback Clicked', { channel: 'email' })}
                >
                  Email
                </a>
                <a
                  href={`tel:${business.phone.replace(/[^0-9]/g, '')}`}
                  onClick={() => trackEvent('Order Fallback Clicked', { channel: 'call' })}
                >
                  Call
                </a>
              </div>
            ) : null}
            {formError ? (
              <div className="form-status error" role="alert">
                <p>{formError}</p>
                <div className="form-fallbacks">
                  <a
                    href={`https://wa.me/${business.whatsappNumber}?text=${encodeURIComponent(orderDetails)}`}
                    target="_blank"
                    rel="noreferrer"
                    onClick={() => trackEvent('Order Fallback Clicked', { channel: 'whatsapp' })}
                  >
                    WhatsApp
                  </a>
                  <a
                    href={fallbackEmailLink}
                    onClick={() => trackEvent('Order Fallback Clicked', { channel: 'email' })}
                  >
                    Email
                  </a>
                </div>
              </div>
            ) : null}
          </form>
        </section>

        <SiteFooter />
      </main>
    </>
  );
}
