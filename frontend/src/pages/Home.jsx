import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Armchair, Building2, LayoutPanelTop, Quote } from 'lucide-react';
import DimensionLine from '../components/DimensionLine';
import Counter from '../components/Counter';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import ProjectSkeletonGrid from '../components/ProjectSkeletonGrid';
import { METRICS, SITE, TESTIMONIALS } from '../data/site';
import { getProjects } from '../services/projectService';

const PILLARS = [
  {
    icon: Building2,
    title: 'Industrial & Civil',
    text: 'Structural steel fabrication, commercial interiors, false ceilings and turnkey civil execution, built to drawing and handed over on schedule.',
    to: '/portfolio?category=industrial_civil',
  },
  {
    icon: LayoutPanelTop,
    title: 'Aluminum Works',
    text: 'Architectural glazing, ACP cladding, sliding windows and doors, and glass partitions for offices and showrooms.',
    to: '/portfolio?category=aluminum_works',
  },
  {
    icon: Armchair,
    title: 'Office & Home Furniture',
    text: 'Workstations, executive desks and conference tables for offices. Modular kitchens, wardrobes and solid-wood pieces for homes.',
    to: '/portfolio?category=office_furniture',
  },
];

export default function Home() {
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [active, setActive] = useState(null);

  useEffect(() => {
    getProjects({ featured: true })
      .then((data) => setFeatured(data.slice(0, 6)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <>
      {/* Hero */}
      <section className="blueprint-grid relative overflow-hidden bg-charcoal text-concrete">
        <div className="container-x py-20 sm:py-28 lg:py-32">
          <h1 className="max-w-4xl text-5xl sm:text-7xl lg:text-8xl">
            We build the shell, the glass and the furniture inside it.
          </h1>
          <DimensionLine animate className="mt-6 h-5 w-full max-w-2xl text-amber" />
          <p className="mt-6 max-w-xl text-lg text-concrete/80">
            Steel and civil works, aluminum glazing and cladding, and custom furniture for offices and homes.
            One workshop designs, fabricates and installs every job.
          </p>
          <div className="mt-8 flex flex-wrap gap-3">
            <Link to="/contact" className="btn-primary">Get a quote <ArrowRight size={18} aria-hidden="true" /></Link>
            <Link to="/portfolio" className="btn-ghost">See finished projects</Link>
          </div>
        </div>
      </section>

      {/* Service pillars */}
      <section className="container-x py-16 sm:py-20">
        <h2 className="text-4xl sm:text-5xl">Three trades, one site team</h2>
        <p className="mt-3 max-w-2xl text-steel">
          Hiring separate vendors for structure, glass and joinery means three schedules to chase. We coordinate all of it.
        </p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {PILLARS.map(({ icon: Icon, title, text, to }) => (
            <Link key={title} to={to} className="group border border-line bg-white p-7 transition-shadow hover:shadow-lg">
              <Icon size={34} className="text-amber-dark" aria-hidden="true" />
              <h3 className="mt-4 text-3xl">{title}</h3>
              <p className="mt-2 text-steel">{text}</p>
              <span className="mt-4 inline-flex items-center gap-1 font-semibold text-amber-dark group-hover:gap-2">
                View projects <ArrowRight size={16} aria-hidden="true" />
              </span>
            </Link>
          ))}
        </div>
      </section>

      {/* Metrics */}
      <section className="bg-charcoal text-concrete">
        <dl className="container-x grid grid-cols-2 gap-y-8 py-12 lg:grid-cols-4">
          {METRICS.map((m) => (
            <div key={m.label} className="border-l-2 border-amber pl-4">
              <dt className="order-2 text-concrete/70">{m.label}</dt>
              <dd className="font-display text-5xl font-bold sm:text-6xl">
                <Counter value={m.value} suffix={m.suffix} />
              </dd>
            </div>
          ))}
        </dl>
      </section>

      {/* Featured projects */}
      <section className="container-x py-16 sm:py-20">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-4xl sm:text-5xl">Recent featured work</h2>
          <Link to="/portfolio" className="font-semibold text-amber-dark hover:underline">View all projects</Link>
        </div>

        {loading && <ProjectSkeletonGrid count={6} />}
        {error && <p className="mt-8 text-red-700" role="alert">{error}</p>}
        {!loading && !error && featured.length === 0 && (
          <p className="mt-8 text-steel">Featured projects will appear here once they are added in the admin panel.</p>
        )}
        {!loading && (
          <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {featured.map((p) => <ProjectCard key={p.id} project={p} onOpen={setActive} />)}
          </div>
        )}
      </section>

      {/* Testimonials */}
      <section className="bg-concrete-dark py-16 sm:py-20">
        <div className="container-x">
          <h2 className="text-4xl sm:text-5xl">What clients say after handover</h2>
          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((t) => (
              <figure key={t.name} className="border-t-4 border-amber bg-white p-6">
                <Quote size={24} className="text-amber-dark" aria-hidden="true" />
                <blockquote className="mt-3 leading-relaxed">{t.quote}</blockquote>
                <figcaption className="mt-4 text-sm">
                  <span className="font-semibold">{t.name}</span>
                  <span className="block text-steel">{t.role}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      </section>

      {/* CTA */}
      <section className="bg-amber text-charcoal">
        <div className="container-x flex flex-wrap items-center justify-between gap-5 py-12">
          <div>
            <h2 className="text-4xl sm:text-5xl">Have a drawing or a floor plan?</h2>
            <p className="mt-2">Upload it with your request and we will send a priced scope after a site visit.</p>
          </div>
          <Link to="/contact" className="btn-dark">Request a quote</Link>
        </div>
      </section>

      {active && <ProjectModal project={active} onClose={() => setActive(null)} />}
    </>
  );
}
