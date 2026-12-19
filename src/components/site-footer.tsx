import Link from "next/link";

export function SiteFooter() {
  const email = process.env.NEXT_PUBLIC_COMPANY_EMAIL;
  const phone = process.env.NEXT_PUBLIC_COMPANY_PHONE;
  const address = process.env.NEXT_PUBLIC_COMPANY_ADDRESS;

  return (
    <footer className="site-footer" id="site-footer">
      <div className="container footer-grid">
        <div>
          <Link className="wordmark footer-wordmark" href="/">
            <span className="brand-mark" aria-hidden="true">S</span><span>SASTRAVA</span>
          </Link>
          <p>Learning, technology, growth, and creative services for what comes next.</p>
        </div>
        <div>
          <h2 className="footer-heading">Explore</h2>
          <Link href="/about">About Us</Link>
          <Link href="/services">Services</Link>
          <Link href="/contact">Contact Us</Link>
        </div>
        <div>
          <h2 className="footer-heading">Get in touch</h2>
          {email ? <a href={`mailto:${email}`}>{email}</a> : <span>Official email to be provided</span>}
          {phone ? <a href={`tel:${phone}`}>{phone}</a> : <span>Contact number to be provided</span>}
          {address ? <span>{address}</span> : <span>Address to be provided</span>}
        </div>
      </div>
      <div className="container footer-bottom">
        <span>© {new Date().getFullYear()} SASTRAVA</span>
        <span>Company details are published when officially provided.</span>
      </div>
    </footer>
  );
}
