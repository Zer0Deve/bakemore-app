// Closes the storefront with brand and copyright information.
export default function SiteFooter() {
  return (
    <footer className="site-footer">
      <div className="page-shell footer-inner">
        <div>
          <span className="footer-brand">bake more</span>
          <p className="footer-tagline">Little moments, sweeter.</p>
        </div>
        <p className="footer-copyright">© {new Date().getFullYear()} Bake More. Made with a little extra love.</p>
      </div>
    </footer>
  )
}
