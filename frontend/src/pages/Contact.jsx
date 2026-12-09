import { useRef, useState } from 'react';
import { CheckCircle2, Clock, Mail, MapPin, Paperclip, Phone } from 'lucide-react';
import DimensionLine from '../components/DimensionLine';
import { CATEGORIES, SITE } from '../data/site';
import { submitInquiry } from '../services/inquiryService';

const EMPTY = { customer_name: '', phone: '', email: '', service_category: '', project_scope: '' };
const MAX_MB = 10;

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [file, setFile] = useState(null);
  const [status, setStatus] = useState('idle'); // idle | sending | done
  const [error, setError] = useState('');
  const fileRef = useRef(null);

  const update = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onFile = (e) => {
    const picked = e.target.files?.[0];
    if (!picked) return setFile(null);
    if (picked.size > MAX_MB * 1024 * 1024) {
      setError(`That file is larger than ${MAX_MB} MB. Choose a smaller PDF or image.`);
      e.target.value = '';
      return setFile(null);
    }
    setError('');
    setFile(picked);
  };

  const onSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setStatus('sending');
    try {
      const data = new FormData();
      Object.entries(form).forEach(([k, v]) => data.append(k, v));
      if (file) data.append('blueprint', file);
      await submitInquiry(data);
      setStatus('done');
      setForm(EMPTY);
      setFile(null);
      if (fileRef.current) fileRef.current.value = '';
    } catch (err) {
      setError(err.message);
      setStatus('idle');
    }
  };

  return (
    <>
      <section className="blueprint-grid bg-charcoal text-concrete">
        <div className="container-x py-16 sm:py-20">
          <h1 className="text-5xl sm:text-6xl">Get a quote</h1>
          <DimensionLine className="mt-4 h-4 w-48 text-amber" />
          <p className="mt-5 max-w-2xl text-lg text-concrete/80">
            Tell us what you want built. We call back within one working day to arrange a site visit.
          </p>
        </div>
      </section>

      <section className="container-x grid gap-10 py-14 lg:grid-cols-5">
        <div className="lg:col-span-3">
          {status === 'done' ? (
            <div className="border-l-4 border-amber bg-white p-8" role="status">
              <CheckCircle2 size={36} className="text-amber-dark" aria-hidden="true" />
              <h2 className="mt-3 text-3xl">Request received</h2>
              <p className="mt-2 text-steel">We will call you within one working day. For urgent work, message us on WhatsApp.</p>
              <button className="btn-outline mt-5" onClick={() => setStatus('idle')}>Send another request</button>
            </div>
          ) : (
            <form onSubmit={onSubmit} className="space-y-5 border border-line bg-white p-6 sm:p-8" noValidate={false}>
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="customer_name" className="label">Your name</label>
                  <input id="customer_name" name="customer_name" required value={form.customer_name} onChange={update} className="field" autoComplete="name" />
                </div>
                <div>
                  <label htmlFor="phone" className="label">Phone number</label>
                  <input id="phone" name="phone" type="tel" required value={form.phone} onChange={update} className="field" autoComplete="tel" placeholder="+91 98765 43210" />
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="label">Email (optional)</label>
                  <input id="email" name="email" type="email" value={form.email} onChange={update} className="field" autoComplete="email" />
                </div>
                <div>
                  <label htmlFor="service_category" className="label">Service needed</label>
                  <select id="service_category" name="service_category" required value={form.service_category} onChange={update} className="field">
                    <option value="" disabled>Choose a service</option>
                    {CATEGORIES.map((c) => <option key={c.key} value={c.key}>{c.label}</option>)}
                    <option value="other">Other or a mix of services</option>
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="project_scope" className="label">Project scope</label>
                <textarea
                  id="project_scope" name="project_scope" required minLength={10} rows={5}
                  value={form.project_scope} onChange={update} className="field"
                  placeholder="Location, approximate area or quantity, materials you prefer, and when you need it done."
                />
              </div>

              <div>
                <label htmlFor="blueprint" className="label">Floor plan or blueprint (optional)</label>
                <label htmlFor="blueprint" className="flex cursor-pointer items-center gap-3 border border-dashed border-steel/60 bg-concrete p-4 hover:border-charcoal">
                  <Paperclip size={20} className="text-amber-dark" aria-hidden="true" />
                  <span className="text-sm">{file ? file.name : `Attach a PDF, JPG, PNG or WebP, up to ${MAX_MB} MB`}</span>
                </label>
                <input
                  ref={fileRef} id="blueprint" type="file" className="sr-only"
                  accept="application/pdf,image/jpeg,image/png,image/webp" onChange={onFile}
                />
              </div>

              {error && <p className="border-l-4 border-red-700 bg-red-50 p-3 text-sm text-red-800" role="alert">{error}</p>}

              <button type="submit" className="btn-primary w-full sm:w-auto" disabled={status === 'sending'}>
                {status === 'sending' ? 'Sending...' : 'Send quote request'}
              </button>
            </form>
          )}
        </div>

        <aside className="space-y-6 lg:col-span-2">
          <div className="border border-line bg-white p-6">
            <h2 className="text-2xl">Visit or call</h2>
            <ul className="mt-4 space-y-3 text-sm">
              <li className="flex gap-3"><Phone size={18} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />
                <a href={`tel:${SITE.phone.replace(/\s/g, '')}`} className="hover:underline">{SITE.phone}</a></li>
              <li className="flex gap-3"><Mail size={18} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />
                <a href={`mailto:${SITE.email}`} className="break-all hover:underline">{SITE.email}</a></li>
              <li className="flex gap-3"><MapPin size={18} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />{SITE.address}</li>
              <li className="flex gap-3"><Clock size={18} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />{SITE.hours}</li>
            </ul>
          </div>

          {/* Map placeholder: replace the src with your Google Maps embed URL */}
          <div className="overflow-hidden border border-line bg-white">
            <iframe
              title={`Map showing ${SITE.name} workshop location`}
              src={`https://www.google.com/maps?q=${encodeURIComponent(SITE.mapQuery)}&output=embed`}
              className="h-64 w-full border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
            />
          </div>
        </aside>
      </section>
    </>
  );
}
