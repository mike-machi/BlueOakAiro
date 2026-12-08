import { useState, useEffect, useRef } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown, Phone, Mail, ExternalLink } from "lucide-react";
import { navigation, quickLinks, type NavItem } from "../../data/navigation";

function TopBar() {
  return (
    <div className="bg-oak-blue-dark text-white text-sm hidden lg:block">
      <div className="max-w-7xl mx-auto px-6 py-2 flex justify-between items-center">
        <div className="flex items-center gap-6">
          <a href={`tel:${quickLinks.phone}`} className="flex items-center gap-1.5 hover:text-oak-gold-light transition-colors">
            <Phone className="w-3.5 h-3.5" />
            {quickLinks.phone}
          </a>
          <a href={`mailto:${quickLinks.email}`} className="flex items-center gap-1.5 hover:text-oak-gold-light transition-colors">
            <Mail className="w-3.5 h-3.5" />
            {quickLinks.email}
          </a>
        </div>
        <div className="flex items-center gap-4">
          <a
            href="https://www.paypal.com/donate/?hosted_button_id=JWDERGC9Z67MC"
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Donate to Blue Oak via PayPal (opens in a new tab)"
            className="inline-flex items-center gap-1.5 rounded text-white/90 underline decoration-white/40 underline-offset-4 transition-colors hover:text-oak-gold-light hover:decoration-oak-gold-light focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-white focus-visible:ring-offset-2 focus-visible:ring-offset-oak-blue-dark"
          >
            Donate
            <ExternalLink className="h-3 w-3" aria-hidden="true" />
          </a>
          <span className="text-white/70">{quickLinks.address}</span>
          <div className="flex items-center gap-3 ml-3">
            <a href={quickLinks.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="hover:text-oak-gold-light transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
            </a>
            <a href={quickLinks.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="hover:text-oak-gold-light transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
            </a>
            <a href={quickLinks.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="hover:text-oak-gold-light transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
            </a>
            <a href={quickLinks.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="hover:text-oak-gold-light transition-colors">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
            </a>
            <a href={quickLinks.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="hover:text-oak-gold-light transition-colors rounded focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
              <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
            </a>
          </div>
        </div>
      </div>
    </div>
  );
}

function DesktopDropdown({ item }: { item: NavItem }) {
  const [open, setOpen] = useState(false);
  const timeout = useRef<ReturnType<typeof setTimeout>>(undefined);
  const location = useLocation();

  const isActive = item.children?.some(child => location.pathname.startsWith(child.href));

  const handleEnter = () => {
    clearTimeout(timeout.current);
    setOpen(true);
  };
  const handleLeave = () => {
    timeout.current = setTimeout(() => setOpen(false), 150);
  };

  return (
    <div className="relative" onMouseEnter={handleEnter} onMouseLeave={handleLeave}>
      <button
        className={`flex items-center gap-1 px-3 py-2 text-sm font-medium transition-colors rounded-lg ${
          isActive
            ? "text-oak-blue bg-oak-blue/5"
            : "text-gray-700 hover:text-oak-blue hover:bg-oak-blue/5"
        }`}
        onClick={() => setOpen(!open)}
        aria-expanded={open}
      >
        {item.label}
        <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute top-full left-0 mt-1 w-72 bg-white rounded-xl shadow-lg shadow-black/10 border border-gray-100 py-2 z-50" style={{ animation: "fade-in 0.2s ease-out" }}>
          {item.children?.map((child) => (
            <div key={child.href}>
              {child.external ? (
                <a
                  href={child.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 px-4 py-3 hover:bg-oak-cream transition-colors group"
                  onClick={() => setOpen(false)}
                >
                  <div className="flex-1">
                    <div className="flex items-center gap-1.5 text-sm font-medium text-gray-900 group-hover:text-oak-blue">
                      {child.label}
                      <ExternalLink className="w-3 h-3 text-gray-400" />
                    </div>
                    {child.description && (
                      <div className="text-xs text-gray-500 mt-0.5">{child.description}</div>
                    )}
                  </div>
                </a>
              ) : (
                <Link
                  to={child.href}
                  className={`flex items-start gap-3 px-4 py-3 hover:bg-oak-cream transition-colors group ${
                    location.pathname === child.href ? "bg-oak-cream" : ""
                  }`}
                  onClick={() => setOpen(false)}
                >
                  <div className="flex-1">
                    <div className="text-sm font-medium text-gray-900 group-hover:text-oak-blue">
                      {child.label}
                    </div>
                    {child.description && (
                      <div className="text-xs text-gray-500 mt-0.5">{child.description}</div>
                    )}
                  </div>
                </Link>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

function MobileMenu({ open, onClose }: { open: boolean; onClose: () => void }) {
  const [expanded, setExpanded] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      document.body.style.overflow = "hidden";
    } else {
      document.body.style.overflow = "";
    }
    return () => { document.body.style.overflow = ""; };
  }, [open]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 lg:hidden">
      {/* Overlay */}
      <div className="absolute inset-0 bg-black/40 backdrop-blur-sm" onClick={onClose} />

      {/* Slide-in panel */}
      <div className="absolute right-0 top-0 bottom-0 w-full max-w-sm bg-white shadow-2xl overflow-y-auto">
        <div className="sticky top-0 bg-white border-b border-gray-100 px-6 py-4 flex items-center justify-between z-10">
          <img src="/images/bocs-logo-blue.png" alt="Blue Oak" className="h-10 w-auto" />
          <button onClick={onClose} className="p-2 rounded-lg hover:bg-gray-100 transition-colors" aria-label="Close menu">
            <X className="w-6 h-6 text-gray-600" />
          </button>
        </div>

        <nav className="px-4 py-4">
          {navigation.map((item) => (
            <div key={item.label} className="border-b border-gray-50 last:border-0">
              <button
                className="w-full flex items-center justify-between px-3 py-4 text-base font-medium text-gray-900"
                onClick={() => setExpanded(expanded === item.label ? null : item.label)}
              >
                {item.label}
                <ChevronDown className={`w-5 h-5 text-gray-400 transition-transform duration-200 ${expanded === item.label ? "rotate-180" : ""}`} />
              </button>

              {expanded === item.label && item.children && (
                <div className="pb-3 pl-3">
                  {item.children.map((child) => (
                    <div key={child.href}>
                      {child.external ? (
                        <a
                          href={child.href}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center gap-2 px-3 py-3 text-sm text-gray-600 hover:text-oak-blue hover:bg-oak-cream rounded-lg transition-colors"
                          onClick={onClose}
                        >
                          {child.label}
                          <ExternalLink className="w-3 h-3 text-gray-400" />
                        </a>
                      ) : (
                        <Link
                          to={child.href}
                          className="block px-3 py-3 text-sm text-gray-600 hover:text-oak-blue hover:bg-oak-cream rounded-lg transition-colors"
                          onClick={onClose}
                        >
                          {child.label}
                          {child.description && (
                            <span className="block text-xs text-gray-400 mt-0.5">{child.description}</span>
                          )}
                        </Link>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </div>
          ))}
        </nav>

        {/* Mobile CTA */}
        <div className="px-6 pb-6 pt-2">
          <Link
            to="/enrollment/info"
            className="block w-full text-center bg-oak-gold hover:bg-oak-gold/90 text-white font-semibold py-3.5 rounded-xl transition-colors shadow-md"
            onClick={onClose}
          >
            Enroll Now
          </Link>
        </div>

        {/* Mobile contact info */}
        <div className="px-6 pb-8 space-y-3">
          <a href={`tel:${quickLinks.phone}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue">
            <Phone className="w-4 h-4" />
            {quickLinks.phone}
          </a>
          <a href={`mailto:${quickLinks.email}`} className="flex items-center gap-2 text-sm text-gray-600 hover:text-oak-blue">
            <Mail className="w-4 h-4" />
            {quickLinks.email}
          </a>
        </div>
      </div>
    </div>
  );
}

export default function Header() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  return (
    <>
      <TopBar />
      <header className={`bg-white transition-shadow duration-300 ${scrolled ? "shadow-md" : "shadow-sm"}`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6">
          <div className="flex items-center justify-between h-[72px] lg:h-20">
            {/* Logo */}
            <Link to="/" className="flex-shrink-0">
              <img
                src="/images/blue-oak-logo.png"
                alt="Blue Oak Charter School"
                className="h-10 sm:h-12 lg:h-14 w-auto max-w-[44vw] object-contain"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-1">
              {navigation.map((item) => (
                <DesktopDropdown key={item.label} item={item} />
              ))}
            </nav>

            {/* Anniversary badge and mobile navigation toggle. */}
            <div className="flex items-center gap-2 sm:gap-3">
              <div className="flex shrink-0 flex-col items-center">
                <span className="hidden sm:inline-flex flex-col items-center leading-tight px-3 py-1 rounded-xl bg-oak-gold/10 border border-oak-gold/30">
                  <span className="text-sm font-heading font-bold text-oak-gold">Celebrating 25 Years</span>
                  <span className="text-[11px] font-medium text-oak-gold/80 tracking-wide">2001–2026</span>
                </span>
              </div>

              <button
                onClick={() => setMobileOpen(true)}
                className="lg:hidden p-2 rounded-lg hover:bg-gray-100 transition-colors"
                aria-label="Open navigation menu"
              >
                <Menu className="w-6 h-6 text-gray-700" />
              </button>
            </div>
          </div>
        </div>
      </header>

      <MobileMenu open={mobileOpen} onClose={() => setMobileOpen(false)} />
    </>
  );
}
