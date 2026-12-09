import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, Phone, X } from 'lucide-react';
import { SITE } from '../data/site';

const LINKS = [
  { to: '/', label: 'Home', end: true },
  { to: '/services', label: 'Services' },
  { to: '/portfolio', label: 'Portfolio' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
];

export default function Navbar() {
  const [open, setOpen] = useState(false);

  const linkClass = ({ isActive }) =>
    `block py-2 font-medium transition-colors md:py-1 ${
      isActive ? 'text-amber md:border-b-2 md:border-amber' : 'text-concrete/85 hover:text-concrete'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-charcoal text-concrete shadow-md">
      <div className="container-x flex h-16 items-center justify-between">
        <Link to="/" className="flex items-center gap-2" onClick={() => setOpen(false)}>
          <img src="/favicon.svg" alt="" className="h-8 w-8" />
          <span className="font-display text-2xl font-bold tracking-tight">{SITE.name}</span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-7 md:flex">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/contact" className="btn-primary !py-2">Get a quote</Link>
        </nav>

        <button
          className="rounded-sm p-2 md:hidden"
          aria-label={open ? 'Close menu' : 'Open menu'}
          aria-expanded={open}
          onClick={() => setOpen((o) => !o)}
        >
          {open ? <X /> : <Menu />}
        </button>
      </div>

      {open && (
        <nav aria-label="Mobile" className="border-t border-concrete/10 bg-charcoal px-5 pb-5 md:hidden">
          {LINKS.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end} className={linkClass} onClick={() => setOpen(false)}>
              {l.label}
            </NavLink>
          ))}
          <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="btn-primary mt-3 w-full">
            <Phone size={18} aria-hidden="true" /> Call {SITE.phone}
          </a>
        </nav>
      )}
    </header>
  );
}
