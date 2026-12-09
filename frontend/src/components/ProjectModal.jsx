import { useCallback, useEffect, useRef, useState } from 'react';
import { Building2, Calendar, ChevronLeft, ChevronRight, Hammer, MapPin, X } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/site';
import SmartImage from './SmartImage';

const fmtDate = (d) =>
  d ? new Date(d).toLocaleDateString('en-IN', { month: 'long', year: 'numeric' }) : null;

export default function ProjectModal({ project, onClose }) {
  const [index, setIndex] = useState(0);
  const closeRef = useRef(null);
  const images = project.images?.length ? project.images : [];

  const next = useCallback(() => setIndex((i) => (i + 1) % Math.max(images.length, 1)), [images.length]);
  const prev = useCallback(() => setIndex((i) => (i - 1 + images.length) % Math.max(images.length, 1)), [images.length]);

  useEffect(() => {
    const onKey = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') next();
      if (e.key === 'ArrowLeft') prev();
    };
    document.addEventListener('keydown', onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    closeRef.current?.focus();
    return () => {
      document.removeEventListener('keydown', onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose, next, prev]);

  const specs = [
    { icon: Building2, label: 'Client type', value: project.client_type },
    { icon: MapPin, label: 'Location', value: project.location },
    { icon: Calendar, label: 'Completed', value: fmtDate(project.completion_date) },
    { icon: Hammer, label: 'Materials used', value: project.materials_used },
  ].filter((s) => s.value);

  return (
    <div
      className="fixed inset-0 z-[60] flex items-start justify-center overflow-y-auto bg-charcoal/90 p-3 sm:p-8"
      role="dialog"
      aria-modal="true"
      aria-label={project.title}
      onClick={onClose}
    >
      <div className="relative w-full max-w-5xl overflow-hidden rounded-sm bg-concrete" onClick={(e) => e.stopPropagation()}>
        <button
          ref={closeRef}
          onClick={onClose}
          aria-label="Close project details"
          className="absolute right-3 top-3 z-10 rounded-full bg-charcoal p-2 text-concrete hover:bg-charcoal-light"
        >
          <X size={20} />
        </button>

        <div className="grid md:grid-cols-5">
          <div className="bg-charcoal md:col-span-3">
            <div className="relative aspect-[4/3]">
              <SmartImage
                src={images[index]?.image_url}
                alt={`${project.title}, photo ${index + 1} of ${Math.max(images.length, 1)}`}
                className="h-full w-full object-cover"
              />
              {images.length > 1 && (
                <>
                  <button onClick={prev} aria-label="Previous photo" className="absolute left-2 top-1/2 -translate-y-1/2 rounded-full bg-charcoal/80 p-2 text-concrete hover:bg-charcoal">
                    <ChevronLeft />
                  </button>
                  <button onClick={next} aria-label="Next photo" className="absolute right-2 top-1/2 -translate-y-1/2 rounded-full bg-charcoal/80 p-2 text-concrete hover:bg-charcoal">
                    <ChevronRight />
                  </button>
                </>
              )}
            </div>
            {images.length > 1 && (
              <div className="flex gap-2 overflow-x-auto p-2">
                {images.map((img, i) => (
                  <button
                    key={img.id}
                    onClick={() => setIndex(i)}
                    aria-label={`Show photo ${i + 1}`}
                    aria-current={i === index}
                    className={`h-16 w-20 shrink-0 overflow-hidden border-2 ${i === index ? 'border-amber' : 'border-transparent opacity-70 hover:opacity-100'}`}
                  >
                    <SmartImage src={img.image_url} alt="" className="h-full w-full object-cover" />
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="p-6 md:col-span-2">
            <p className="text-sm font-semibold text-amber-dark">{CATEGORY_LABELS[project.category]}</p>
            <h2 className="mt-1 text-3xl">{project.title}</h2>
            {project.description && <p className="mt-3 leading-relaxed text-steel">{project.description}</p>}
            <dl className="mt-5 space-y-3 border-t border-line pt-5">
              {specs.map(({ icon: Icon, label, value }) => (
                <div key={label} className="flex gap-3">
                  <Icon size={18} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />
                  <div>
                    <dt className="text-sm font-semibold">{label}</dt>
                    <dd className="text-sm text-steel">{value}</dd>
                  </div>
                </div>
              ))}
            </dl>
          </div>
        </div>
      </div>
    </div>
  );
}
