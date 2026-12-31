import usePageMotion from '../hooks/usePageMotion';
import { Analytics } from '@vercel/analytics/react';
import { SpeedInsights } from '@vercel/speed-insights/react';
import '../styles/globals.css';

export default function App({ Component, pageProps, router }) {
  // Hash links and query changes stay on the same page.
  usePageMotion(router.asPath.split(/[?#]/)[0]);

  return (
    <>
      <Component {...pageProps} />
      <Analytics />
      <SpeedInsights />
    </>
  );
}
