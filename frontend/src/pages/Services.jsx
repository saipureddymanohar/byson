import { Link } from 'react-router-dom';
import { Check } from 'lucide-react';
import DimensionLine from '../components/DimensionLine';

const SERVICES = [
  {
    id: 'industrial-civil',
    title: 'Industrial & Civil Works',
    category: 'industrial_civil',
    summary: 'Structures and interiors executed from one drawing set, with our own fabrication team and site supervisors.',
    points: [
      'Structural fabrication: pre-engineered sheds, portal frames, mezzanines, crane gantries and platforms',
      'Commercial interiors: partitions, flooring, painting and service integration',
      'False ceilings: gypsum, grid and acoustic tile systems with cove lighting',
      'Turnkey civil execution: foundations, RCC, masonry, plastering and industrial flooring',
    ],
    spec: 'Typical lead time: 3 to 10 weeks, depending on area and design approval',
  },
  {
    id: 'aluminum',
    title: 'Aluminum Fabrication',
    category: 'aluminum_works',
    summary: 'Facades, windows and partitions fabricated to measured site dimensions and installed by trained fitters.',
    points: [
      'Architectural glazing: structural, semi-unitised and curtain wall systems',
      'ACP cladding with concealed fixing and sealed joints',
      'Sliding and casement windows and doors with thermal-break options',
      'Office glass partitions: frameless, framed and acoustic types',
    ],
    spec: 'Glass options: toughened, laminated, double-glazed and low-E',
  },
  {
    id: 'office-furniture',
    title: 'Office Furniture',
    category: 'office_furniture',
    summary: 'Furniture planned around your floor layout, cabling and headcount, then built in our workshop.',
    points: [
      'Modular workstations with privacy screens and cable management',
      'Executive desks and cabin furniture in veneer or laminate',
      'Conference and boardroom tables with integrated power and data',
      'Reception counters, storage walls and lockable cabinets',
    ],
    spec: 'Bulk orders: a 40-seat cluster is typically delivered in 4 to 6 weeks',
  },
  {
    id: 'home-furniture',
    title: 'Home Furniture',
    category: 'home_furniture',
    summary: 'Kitchens, wardrobes and solid-wood pieces measured and fitted to your rooms.',
    points: [
      'Modular kitchens with soft-close hardware and quartz or granite tops',
      'Full-height wardrobes with lofts, internal lighting and accessories',
      'Custom solid-wood pieces: beds, dining sets, doors and panelling',
      'Marine and BWP plywood carcasses with a written finish specification',
    ],
    spec: 'Typical lead time: 3 to 5 weeks after design sign-off',
  },
];

export default function Services() {
  return (
    <>
      <section className="blueprint-grid bg-charcoal text-concrete">
        <div className="container-x py-16 sm:py-20">
          <h1 className="text-5xl sm:text-6xl">Services</h1>
          <DimensionLine className="mt-4 h-4 w-48 text-amber" />
          <p className="mt-5 max-w-2xl text-lg text-concrete/80">
            Four lines of work, each with its own fabrication team. Pick one, or combine them under a single schedule.
          </p>
        </div>
      </section>

      <div className="container-x divide-y divide-line py-6">
        {SERVICES.map((s) => (
          <section key={s.id} id={s.id} className="grid gap-8 py-12 md:grid-cols-5" aria-labelledby={`${s.id}-h`}>
            <div className="md:col-span-2">
              <h2 id={`${s.id}-h`} className="text-4xl">{s.title}</h2>
              <p className="mt-3 text-steel">{s.summary}</p>
              <p className="mt-4 border-l-4 border-amber pl-3 text-sm font-medium">{s.spec}</p>
              <Link to={`/portfolio?category=${s.category}`} className="mt-5 inline-block font-semibold text-amber-dark hover:underline">
                See {s.title.toLowerCase()} projects
              </Link>
            </div>
            <ul className="space-y-4 md:col-span-3">
              {s.points.map((p) => (
                <li key={p} className="flex gap-3 border border-line bg-white p-4">
                  <Check size={20} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />
                  <span>{p}</span>
                </li>
              ))}
            </ul>
          </section>
        ))}
      </div>

      <section className="bg-amber text-charcoal">
        <div className="container-x flex flex-wrap items-center justify-between gap-4 py-10">
          <h2 className="text-3xl sm:text-4xl">Not sure which service fits your project?</h2>
          <Link to="/contact" className="btn-dark">Describe it to us</Link>
        </div>
      </section>
    </>
  );
}
