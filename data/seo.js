export const siteUrl = 'https://www.vedhenna.com';
export const defaultSocialImage = '/vedhenna-social.jpg';

export const getAbsoluteUrl = (path = '/') => {
  if (path.startsWith('http')) {
    return path;
  }

  return `${siteUrl}${path.startsWith('/') ? path : `/${path}`}`;
};

export const socialImageMeta = {
  url: getAbsoluteUrl(defaultSocialImage),
  width: '1200',
  height: '630'
};

export const getBreadcrumbJsonLd = (items) => ({
  '@context': 'https://schema.org',
  '@type': 'BreadcrumbList',
  itemListElement: items.map((item, index) => ({
    '@type': 'ListItem',
    position: index + 1,
    name: item.name,
    item: getAbsoluteUrl(item.path)
  }))
});

export const getFaqJsonLd = (questions) => ({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: questions.map((question) => ({
    '@type': 'Question',
    name: question.question,
    acceptedAnswer: {
      '@type': 'Answer',
      text: question.answer
    }
  }))
});
