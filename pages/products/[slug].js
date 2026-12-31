import Head from 'next/head';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../data/analytics';
import { getProductApplyPath, getProductBySlug, products } from '../../data/products';
import {
  getAbsoluteUrl,
  getBreadcrumbJsonLd,
  getFaqJsonLd,
  siteUrl,
  socialImageMeta
} from '../../data/seo';

const ingredientSlugs = {
  Amla: 'amla',
  Reetha: 'reetha',
  Shikakai: 'shikakai',
  Bhringraj: 'bhringraj',
  Kathha: 'kathha',
  'Hibiscus flowers': 'hibiscus-flowers',
  'Fenugreek seeds': 'fenugreek-seeds',
  Amaltas: 'amaltas'
};

export default function ProductPage({ product }) {
  const title = `${product.name} | Vedhenna`;
  const description = product.metaDescription || `${product.name}: ${product.heroLine}`;
  const canonicalPath = `/products/${product.slug}`;
  const canonicalUrl = `${siteUrl}${canonicalPath}`;
  const productJsonLd = {
    '@context': 'https://schema.org',
    '@type': 'Product',
    name: product.name,
    image: getAbsoluteUrl(product.image),
    description,
    brand: {
      '@type': 'Brand',
      name: 'Vedhenna'
    },
    category: product.category,
    offers: {
      '@type': 'Offer',
      url: canonicalUrl,
      priceCurrency: 'INR',
      price: product.priceValue,
      availability: product.availability,
      itemCondition: 'https://schema.org/NewCondition',
      seller: {
        '@type': 'HealthAndBeautyBusiness',
        name: 'Vedhenna'
      }
    }
  };
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Vedhenna', path: '/' },
    { name: 'Products', path: '/products' },
    { name: product.name, path: canonicalPath }
  ]);
  const faqJsonLd = getFaqJsonLd(product.faqs);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={canonicalUrl} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="product" />
        <meta property="og:url" content={canonicalUrl} />
        <meta property="og:image" content={socialImageMeta.url} />
        <meta property="og:image:width" content={socialImageMeta.width} />
        <meta property="og:image:height" content={socialImageMeta.height} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={socialImageMeta.url} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(productJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(faqJsonLd) }}
        />
      </Head>

      <SiteHeader product={product} />
      <main className="ingredient-page product-page">
        <header className="product-intro">
          <img src={product.image} alt="" width="1717" height="916" />
          <div>
            <a className="product-back" href="/products">Back to products</a>
            <h1>{product.name}</h1>
            <div className="product-card-meta">
              <span>{product.introductoryPrice}</span>
              <span>{product.status}</span>
            </div>
            <p>{product.heroLine}</p>
            <div className="product-card-actions">
              <a
                className="button primary"
                href={`/order?product=${product.slug}`}
                onClick={() => trackEvent('Order CTA Clicked', {
                  location: 'product_detail_hero',
                  product: product.slug
                })}
              >
                Order now
              </a>
              <a className="button secondary" href={getProductApplyPath(product)}>
                How to apply
              </a>
            </div>
          </div>
        </header>

        <section className="product-detail-section">
          <article className="ingredient-info-card product-summary-card">
            <p className="eyebrow">Product details</p>
            <h2>{product.name}</h2>
            <p>{product.detail}</p>
            <p>{product.audience}</p>
            <dl className="product-facts">
              <div>
                <dt>Unit</dt>
                <dd>{product.unit}</dd>
              </div>
              <div>
                <dt>Introductory price</dt>
                <dd>{product.introductoryPrice}</dd>
              </div>
              <div>
                <dt>Status</dt>
                <dd>{product.status}</dd>
              </div>
            </dl>
          </article>

          <article className="ingredient-info-card">
            <p className="eyebrow">Ingredients</p>
            <h2>What goes into this product</h2>
            <p>{product.ingredientNote}</p>
            <div className="ingredient-list product-ingredient-list">
              {product.ingredients.map((ingredient) => {
                const slug = ingredientSlugs[ingredient];

                return slug ? (
                  <a className="ingredient-chip" href={`/ingredients/${slug}`} key={ingredient}>
                    {ingredient}
                  </a>
                ) : (
                  <span className="ingredient-chip product-ingredient-chip" key={ingredient}>
                    {ingredient}
                  </span>
                );
              })}
            </div>
          </article>

          <article className="ingredient-info-card">
            <p className="eyebrow">Benefits</p>
            <h2>Why customers may choose it</h2>
            <p>{product.expectedResults}</p>
            <ul>
              {product.benefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </article>

          <article className="ingredient-info-card">
            <p className="eyebrow">Application</p>
            <h2>Product-aware guidance</h2>
            <p>{product.applyIntro}</p>
            <p>{product.orderNote}</p>
            <div className="ingredient-actions">
              <a className="button primary" href={getProductApplyPath(product)}>
                Read how to apply
              </a>
              <a
                className="button secondary"
                href={`/order?product=${product.slug}`}
                onClick={() => trackEvent('Order CTA Clicked', {
                  location: 'product_detail_application',
                  product: product.slug
                })}
              >
                Start order
              </a>
            </div>
          </article>

          <article className="ingredient-info-card product-faq-card">
            <p className="eyebrow">Questions</p>
            <h2>Common questions about {product.shortName}</h2>
            <div className="faq-list">
              {product.faqs.map((faq) => (
                <div className="faq-item" key={faq.question}>
                  <h3>{faq.question}</h3>
                  <p>{faq.answer}</p>
                </div>
              ))}
            </div>
          </article>
        </section>

        <SiteFooter />
      </main>
    </>
  );
}

export function getStaticPaths() {
  return {
    paths: products.map((product) => ({
      params: { slug: product.slug }
    })),
    fallback: false
  };
}

export function getStaticProps({ params }) {
  return {
    props: {
      product: getProductBySlug(params.slug)
    }
  };
}
