import { track } from '@vercel/analytics';

export const trackEvent = (name, properties = {}) => {
  try {
    track(name, properties);
  } catch (error) {
    // Analytics should never block ordering or contact actions.
  }
};

export const getProductQuantityPayload = (items) => ({
  product_count: items.length,
  total_quantity: items.reduce((total, item) => total + item.quantity, 0),
  products: items.map((item) => `${item.slug}:${item.quantity}`).join(',')
});
