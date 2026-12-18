import Link from "next/link";
import { SignOutButton } from "@/components/sign-out-button";
import { getPublicPageSession } from "@/lib/public-page-session";

const links = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About Us" },
  { href: "/services", label: "Services" },
  { href: "/contact", label: "Contact Us" },
];

export async function SiteHeader() {
  const previewMode = !process.env.DATABASE_URL;
  const session = await getPublicPageSession();
  const dashboardPath = session?.user?.role === "ADMIN" ? "/admin" : "/dashboard";

  return (
    <>
      {previewMode && (
        <div className="preview-notice" role="status">
          <strong>Preview mode</strong>
          <span>Showing included starter service copy. Sign-in, enquiries, and interest tracking stay inactive until the database is configured.</span>
        </div>
      )}
      <header className="site-header">
        <div className="container header-inner">
          <Link className="wordmark" href="/" aria-label="SASTRAVA home">
            <span className="brand-mark" aria-hidden="true">S</span>
            <span>SASTRAVA</span>
          </Link>
          <nav className="primary-nav" aria-label="Main navigation">
            {links.map((link) => <Link key={link.href} href={link.href}>{link.label}</Link>)}
          </nav>
          <div className="header-actions">
            {session?.user?.id ? (
              <>
                <Link className="button button-small button-outline" href={dashboardPath}>Dashboard</Link>
                <SignOutButton />
              </>
            ) : (
              <>
                <Link className="text-link" href="/signup">Sign Up</Link>
                <Link className="button button-small button-dark" href="/login">Login</Link>
              </>
            )}
          </div>
        </div>
      </header>
    </>
  );
}
