import Head from 'next/head';
import SiteHeader from '../../components/SiteHeader';
import SiteFooter from '../../components/SiteFooter';
import { getIngredientBySlug, ingredientPages } from '../../data/ingredients';
import { getBreadcrumbJsonLd, siteUrl, socialImageMeta } from '../../data/seo';

export default function IngredientPage({ ingredient }) {
  const title = `${ingredient.name} in Vedhenna Hair Care Products`;
  const ingredientVerb = ingredient.plural ? 'are' : 'is';
  const description = `${ingredient.name} ${ingredientVerb} one of the botanicals used in Vedhenna natural hair care products for color, conditioning, and everyday hair wellness.`;
  const canonicalPath = `/ingredients/${ingredient.slug}`;
  const breadcrumbJsonLd = getBreadcrumbJsonLd([
    { name: 'Vedhenna', path: '/' },
    { name: 'Ingredients', path: '/#ingredients' },
    { name: ingredient.name, path: canonicalPath }
  ]);

  return (
    <>
      <Head>
        <title>{title}</title>
        <meta name="description" content={description} />
        <link rel="canonical" href={`${siteUrl}${canonicalPath}`} />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={description} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={`${siteUrl}${canonicalPath}`} />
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
      <main className="ingredient-page">
        <header className="ingredient-page-header">
          <a href="/#ingredients">Back to ingredients</a>
          <p className="eyebrow">Vedhenna Ingredient</p>
          <h1>{ingredient.name} in Vedhenna</h1>
          <p className="botanical-name">{ingredient.botanicalName}</p>
          <p>
            {ingredient.summary} In Vedhenna, this ingredient is part of a botanical natural hair care product family
            created for customers who want natural color, conditioning, and a simple application routine.
          </p>
        </header>

        <section className="ingredient-detail-grid">
          {ingredient.image ? (
            <figure className="botanical-photo-frame">
              <img className="botanical-photo" src={ingredient.image} alt={`${ingredient.name} botanical ingredient`} />
              {ingredient.imageCredit ? (
                <figcaption>
                  <a href={ingredient.imageCreditUrl} target="_blank" rel="noreferrer">
                    {ingredient.imageCredit}
                  </a>
                </figcaption>
              ) : null}
            </figure>
          ) : (
            <div className={`botanical-visual ${ingredient.visual}`} aria-label={`${ingredient.name} botanical illustration`}>
              <span>{ingredient.name}</span>
            </div>
          )}

          <article className="ingredient-info-card">
            <h2>Role in Vedhenna</h2>
            <p>
              {ingredient.vedhennaRole} It works with the other Vedhenna botanicals to support balanced hair care products
              instead of a single-ingredient treatment.
            </p>
            <div className="ingredient-actions">
              <a className="button primary" href="/order">Order Vedhenna</a>
              <a className="button secondary" href="/usage-and-benefits">Usage and benefits</a>
            </div>
          </article>

          <article className="ingredient-info-card">
            <h2>Why this botanical is included</h2>
            <ul>
              {ingredient.botanicalProperties.map((property) => (
                <li key={property}>{property}</li>
              ))}
            </ul>
          </article>

          <article className="ingredient-info-card">
            <h2>How it supports the blend</h2>
            <ul>
              {ingredient.hairBenefits.map((benefit) => (
                <li key={benefit}>{benefit}</li>
              ))}
            </ul>
          </article>
        </section>

        <section className="ingredient-next">
          <h2>Explore more Vedhenna ingredients</h2>
          <div className="ingredient-list">
            {ingredientPages
              .filter((item) => item.slug !== ingredient.slug)
              .map((item) => (
                <a className="ingredient-chip" href={`/ingredients/${item.slug}`} key={item.slug}>
                  {item.name}
                </a>
            ))}
          </div>
        </section>
        <SiteFooter />
      </main>
    </>
  );
}

export function getStaticPaths() {
  return {
    paths: ingredientPages.map((ingredient) => ({
      params: { slug: ingredient.slug }
    })),
    fallback: false
  };
}

export function getStaticProps({ params }) {
  return {
    props: {
      ingredient: getIngredientBySlug(params.slug)
    }
  };
}
