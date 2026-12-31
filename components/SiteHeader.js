import { useEffect, useRef, useState } from 'react';
import { useRouter } from 'next/router';
import { getProductApplyPath } from '../data/products';

export default function SiteHeader({ product }) {
  const { pathname } = useRouter();
  const [open, setOpen] = useState(false);
  const toggle = useRef(null);
  const header = useRef(null);

  useEffect(() => {
    if (!open) return;
    function closeOutside(event) {
      if (!header.current.contains(event.target)) setOpen(false);
    }
    function escape(event) {
      if (event.key === 'Escape') {
        setOpen(false);
        toggle.current.focus();
      }
    }
    document.addEventListener('pointerdown', closeOutside);
    document.addEventListener('focusin', closeOutside);
    document.addEventListener('keydown', escape);
    return () => {
      document.removeEventListener('pointerdown', closeOutside);
      document.removeEventListener('focusin', closeOutside);
      document.removeEventListener('keydown', escape);
    };
  }, [open]);

  const links = [
    ['Ingredients', '/#ingredients', '/ingredients'],
    ['Benefits', '/usage-and-benefits', '/usage-and-benefits'],
    ['How to apply', product ? getProductApplyPath(product) : '/how-to-apply', '/how-to-apply'],
    ['Reviews', '/#reviews'],
    ['Contact', '/#contact']
  ];

  return (
    <header className="site-header" ref={header}>
      <a className="brand" href="/" aria-label="Vedhenna home">
        <svg viewBox="0 0 32 32" width="28" height="28" fill="currentColor" aria-hidden="true">
          <path d="M14 28C14 14 22 9 28 4c1 13-3 21-14 24ZM12 26C3 23 2 16 3 10c7 2 11 7 9 16Z" />
        </svg>
        Vedhenna
      </a>
      <nav aria-label="Primary" onClick={(event) => {
        if (event.target.closest('a')) setOpen(false);
      }}>
        <a href="/products" aria-current={pathname.startsWith('/products') ? 'location' : undefined}>Products</a>
        <button className="menu-toggle" ref={toggle} type="button" aria-controls="site-links"
          aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>
          <svg viewBox="0 0 24 24" width="22" height="22" stroke="currentColor" strokeWidth="2" aria-hidden="true">
            <path d={open ? 'M5 5L19 19M19 5L5 19' : 'M3 6H21M3 12H21M3 18H21'} />
          </svg>
        </button>
        <div id="site-links" className={open ? 'nav-links is-open' : 'nav-links'}>
          {links.map(([label, href, route]) => (
            <a key={label} href={href} aria-current={route && pathname.startsWith(route) ? 'location' : undefined}>
              {label}
            </a>
          ))}
        </div>
        <a className="nav-order" href={product ? `/order?product=${product.slug}` : '/order'}>Order</a>
      </nav>
    </header>
  );
}
