import { Link } from 'react-router-dom';
import { Clock, Mail, MapPin, Phone } from 'lucide-react';
import { CATEGORIES, SITE } from '../data/site';

export default function Footer() {
  return (
    <footer className="bg-charcoal text-concrete/80">
      <div className="container-x grid gap-10 py-14 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="font-display text-3xl font-bold text-concrete">{SITE.legalName}</p>
          <p className="mt-3 max-w-md">{SITE.tagline}. We design, fabricate and install, so one team answers for the result.</p>
        </div>

        <div>
          <h2 className="mb-3 text-xl text-concrete">Work we do</h2>
          <ul className="space-y-2">
            {CATEGORIES.map((c) => (
              <li key={c.key}>
                <Link to={`/portfolio?category=${c.key}`} className="hover:text-amber">{c.label}</Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h2 className="mb-3 text-xl text-concrete">Reach us</h2>
          <ul className="space-y-3 text-sm">
            <li className="flex gap-2"><Phone size={16} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
              <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="hover:text-amber">{SITE.phone}</a></li>
            <li className="flex gap-2"><Mail size={16} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />
              <a href={`mailto:${SITE.email}`} className="break-all hover:text-amber">{SITE.email}</a></li>
            <li className="flex gap-2"><MapPin size={16} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />{SITE.address}</li>
            <li className="flex gap-2"><Clock size={16} className="mt-0.5 shrink-0 text-amber" aria-hidden="true" />{SITE.hours}</li>
          </ul>
        </div>
      </div>
      <div className="border-t border-concrete/10 py-4 text-center text-sm">
        &copy; {new Date().getFullYear()} {SITE.legalName}. <Link to="/admin/login" className="underline-offset-2 hover:underline">Admin</Link>
      </div>
    </footer>
  );
}
