export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <p>&copy; {new Date().getFullYear()} Vedhenna. All rights reserved.</p>
      <p>Vedhenna is a product of <strong>SARSALABS&nbsp;Pvt.&nbsp;Ltd.</strong></p>
      <nav aria-label="Footer">
        <a href="/products">Products</a>
        <a href="/how-to-apply">How to apply</a>
        <a href="/feedback">Leave feedback</a>
        <a href="/#contact">Contact us</a>
      </nav>
    </footer>
  );
}
