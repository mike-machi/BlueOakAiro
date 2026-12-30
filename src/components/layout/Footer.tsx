import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, ExternalLink } from "lucide-react";
import { quickLinks } from "../../data/navigation";

export default function Footer() {
  return (
    <footer className="bg-oak-blue-dark text-white">
      {/* Main footer */}
      <div className="max-w-7xl mx-auto px-6 py-8">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Brand column */}
          <div className="lg:col-span-1">
            <Link to="/" className="inline-block mb-4">
              <img src="/images/bocs-logo-blue.png" alt="Blue Oak Charter School" className="h-12 w-auto brightness-0 invert" />
            </Link>
            <p className="text-white/70 text-sm leading-relaxed mb-4">
              A free, public, Waldorf-inspired K-8 charter school nurturing the whole child through arts-integrated, experiential education.
            </p>
            <div className="inline-flex items-center gap-3 bg-white rounded-xl px-3 py-2 mb-6">
              <img
                src="/images/anniversary-badge-round.png"
                alt="Blue Oak School 25th Anniversary"
                className="h-14 w-14 flex-shrink-0"
              />
              <div className="pr-1">
                <p className="text-oak-blue-dark text-sm font-bold leading-tight font-heading">Celebrating 25 Years</p>
                <p className="text-oak-blue text-xs">2001 – 2026</p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <a href={quickLinks.social.facebook} target="_blank" rel="noopener noreferrer" aria-label="Facebook" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z"/></svg>
              </a>
              <a href={quickLinks.social.instagram} target="_blank" rel="noopener noreferrer" aria-label="Instagram" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zM12 0C8.741 0 8.333.014 7.053.072 2.695.272.273 2.69.073 7.052.014 8.333 0 8.741 0 12c0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98C8.333 23.986 8.741 24 12 24c3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.979-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.979-6.98C15.668.014 15.259 0 12 0zm0 5.838a6.162 6.162 0 100 12.324 6.162 6.162 0 000-12.324zM12 16a4 4 0 110-8 4 4 0 010 8zm6.406-11.845a1.44 1.44 0 100 2.881 1.44 1.44 0 000-2.881z"/></svg>
              </a>
              <a href={quickLinks.social.youtube} target="_blank" rel="noopener noreferrer" aria-label="YouTube" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M23.498 6.186a3.016 3.016 0 00-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 00.502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 002.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 002.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z"/></svg>
              </a>
              <a href={quickLinks.social.linkedin} target="_blank" rel="noopener noreferrer" aria-label="LinkedIn" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24"><path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433a2.062 2.062 0 01-2.063-2.065 2.064 2.064 0 112.063 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/></svg>
              </a>
              <a href={quickLinks.social.tiktok} target="_blank" rel="noopener noreferrer" aria-label="TikTok" className="w-9 h-9 rounded-full bg-white/10 hover:bg-white/20 flex items-center justify-center transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-white">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24" aria-hidden="true"><path d="M12.525.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z" /></svg>
              </a>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Quick Links</h3>
            <ul className="space-y-3">
              <li><Link to="/about/our-school" className="text-sm text-white/70 hover:text-white transition-colors">Our School</Link></li>
              <li><Link to="/enrollment/info" className="text-sm text-white/70 hover:text-white transition-colors">Enrollment</Link></li>
              <li><Link to="/academics/waldorf-education" className="text-sm text-white/70 hover:text-white transition-colors">Waldorf Education</Link></li>
              <li><Link to="/resources/calendar" className="text-sm text-white/70 hover:text-white transition-colors">Calendar & Events</Link></li>
              <li><Link to="/support/donate" className="text-sm text-white/70 hover:text-white transition-colors">Donate</Link></li>
            </ul>
          </div>

          {/* For Families */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">For Families</h3>
            <ul className="space-y-3">
              <li><Link to="/resources/parents" className="text-sm text-white/70 hover:text-white transition-colors">Parent Resources</Link></li>
              <li><Link to="/resources/students" className="text-sm text-white/70 hover:text-white transition-colors">Student Resources</Link></li>
              <li><Link to="/resources/attendance" className="text-sm text-white/70 hover:text-white transition-colors">Report an Absence</Link></li>
              <li><Link to="/resources/counseling" className="text-sm text-white/70 hover:text-white transition-colors">Counseling & Crisis</Link></li>
              <li><Link to="/resources/after-school" className="text-sm text-white/70 hover:text-white transition-colors">After School Programs</Link></li>
              <li>
                <a href={quickLinks.employment} target="_blank" rel="noopener noreferrer" className="text-sm text-white/70 hover:text-white transition-colors inline-flex items-center gap-1">
                  Employment
                  <ExternalLink className="w-3 h-3" />
                </a>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-white/50 mb-4">Contact Us</h3>
            <ul className="space-y-4">
              <li>
                <a href={`tel:${quickLinks.phone}`} className="flex items-start gap-3 text-sm text-white/70 hover:text-white transition-colors">
                  <Phone className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    <div>{quickLinks.phone}</div>
                    <div className="text-xs text-white/40">Fax: {quickLinks.fax}</div>
                  </div>
                </a>
              </li>
              <li>
                <a href={`mailto:${quickLinks.email}`} className="flex items-start gap-3 text-sm text-white/70 hover:text-white transition-colors">
                  <Mail className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  {quickLinks.email}
                </a>
              </li>
              <li>
                <a
                  href="https://maps.google.com/?q=2485+Apodaca+Place+Chico+CA+95928"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-3 text-sm text-white/70 hover:text-white transition-colors"
                >
                  <MapPin className="w-4 h-4 mt-0.5 flex-shrink-0" />
                  <div>
                    2485 Apodaca Place<br />
                    Chico, CA 95928
                  </div>
                </a>
              </li>
            </ul>
          </div>
        </div>
      </div>

      {/* Affiliations bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-6">
          <p className="text-center text-xs text-white/40 leading-relaxed">
            Proud members of the California Charter School Association, Charter School Development Center,
            and Alliance for Public Waldorf Education.
          </p>
        </div>
      </div>

      {/* Copyright bar */}
      <div className="border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 py-4 flex flex-col sm:flex-row items-center justify-between gap-2">
          <p className="text-xs text-white/30">
            © {new Date().getFullYear()} Blue Oak Charter School. All rights reserved.
          </p>
          <p className="text-xs text-white/30">
            Authorized by Chico Unified School District (CUSD)
          </p>
          <Link to="/admin" className="text-xs text-white/30 hover:text-white/60 transition-colors">
            Admin
          </Link>
        </div>
      </div>
    </footer>
  );
}
