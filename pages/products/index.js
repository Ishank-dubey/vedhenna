import Head from 'next/head';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import { trackEvent } from '../../data/analytics';
import { products } from '../../data/products';
import { getBreadcrumbJsonLd, siteUrl, socialImageMeta } from '../../data/seo';

const title = 'Vedhenna Product Catalogue | Natural Hair Care';
const description =
  'Explore Vedhenna Henna Paste and Vedhenna Hair Pack, two botanical hair care products from Hyderabad.';
const breadcrumbJsonLd = getBreadcrumbJsonLd([
  { name: 'Vedhenna', path: '/' },
  { name: 'Products', path: '/products' }
]);

export default function ProductsPage() {
  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${siteUrl}/products`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="website" />
        <meta property="og:url" content={`${siteUrl}/products`} />
        <meta property="og:image" content={socialImageMeta.url} />
        <meta property="og:image:width" content={socialImageMeta.width} />
        <meta property="og:image:height" content={socialImageMeta.height} />
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:image" content={socialImageMeta.url} />
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
        />
      </Head>

      <SiteHeader />
      <main className="ingredient-page product-catalogue-page">
        <section className="product-catalogue-section">
          <h1>Our products</h1>
          <div className="product-grid catalogue-grid">
            {products.map((product) => (
              <article className="product-card" key={product.slug}>
                <h2>{product.name}</h2>
                <p>{product.heroLine}</p>
                <div className="product-card-meta">
                  <span>{product.introductoryPrice}</span>
                  <span>{product.status}</span>
                </div>
                <div className="product-card-actions">
                  <a className="button primary" href={`/products/${product.slug}`}>View product</a>
                  <a
                    className="button secondary"
                    href={`/order?product=${product.slug}`}
                    onClick={() => trackEvent('Order CTA Clicked', {
                      location: 'product_catalogue',
                      product: product.slug
                    })}
                  >
                    Order now
                  </a>
                </div>
              </article>
            ))}
          </div>
        </section>

        <SiteFooter />
      </main>
    </>
  );
}
