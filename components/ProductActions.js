import { trackEvent } from '../data/analytics';
import { getProductApplyPath } from '../data/products';

export default function ProductActions({ product, location, showGuide = false }) {
  const { slug, shortName } = product;
  const linkLabel = showGuide ? 'How to apply' : 'View details';

  return (
    <div className="product-card-actions">
      <a
        className="product-order"
        href={`/order?product=${slug}`}
        aria-label={`Order now: ${shortName}`}
        onClick={() => trackEvent('Order CTA Clicked', { location, product: slug })}
      >
        <svg width="19" height="19" viewBox="0 0 24 24" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 7.5h14l1 12a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 19.5l1-12Z" />
          <path d="M8.5 10V6a3.5 3.5 0 0 1 7 0v4" />
        </svg>
        Order now
      </a>
      <a
        className="product-more"
        href={showGuide ? getProductApplyPath(product) : `/products/${slug}`}
        aria-label={`${linkLabel}: ${shortName}`}
      >
        {linkLabel}
        <svg width="16" height="16" viewBox="0 0 20 20" fill="none" stroke="currentColor"
          strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M3 10h14m-6-6 6 6-6 6" />
        </svg>
      </a>
    </div>
  );
}
