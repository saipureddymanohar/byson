import { Link } from 'react-router-dom';
import { Cog, Compass, HardHat, Ruler, ShieldCheck, Wrench } from 'lucide-react';
import DimensionLine from '../components/DimensionLine';

const STEPS = [
  { icon: Compass, title: 'Site visit', text: 'We measure the space, check services and access, and note what the building will and will not allow.' },
  { icon: Ruler, title: 'CAD and 3D design', text: 'You receive dimensioned drawings and a 3D view with a fixed scope and price, before any material is ordered.' },
  { icon: Cog, title: 'Workshop fabrication', text: 'Steel, aluminum and joinery are made indoors to drawing, so weather and site clutter do not delay the work.' },
  { icon: Wrench, title: 'On-site installation', text: 'Our own fitters install, test and clean up. A punch list is closed with you before final handover.' },
];

const CAPABILITIES = [
  'Steel cutting, welding and powder-coat line for structural sections and frames',
  'Aluminum cutting, notching and assembly benches for windows, doors and glazing units',
  'Wood shop with panel saws, edge banding and a dust-controlled finishing booth',
  'In-house CAD and 3D drafting team for shop drawings and client approvals',
];

const STANDARDS = [
  { title: 'Safety on every site', text: 'Helmets, harnesses and permits for work at height and hot work. A daily toolbox talk is logged by the site supervisor.' },
  { title: 'Material traceability', text: 'Steel test certificates, glass specifications and plywood grades are kept with the job file and shown on request.' },
  { title: 'Inspection before handover', text: 'Dimensions, welds, joints, sealant lines and hardware operation are checked against the drawing, with photos recorded.' },
];

export default function About() {
  return (
    <>
      <section className="blueprint-grid bg-charcoal text-concrete">
        <div className="container-x py-16 sm:py-20">
          <h1 className="text-5xl sm:text-6xl">About the workshop</h1>
          <DimensionLine className="mt-4 h-4 w-48 text-amber" />
          <p className="mt-5 max-w-2xl text-lg text-concrete/80">
            We started as a steel fabrication unit and grew into aluminum and furniture because clients kept asking for one team to finish the whole space.
          </p>
        </div>
      </section>

      <section className="container-x grid gap-10 py-16 md:grid-cols-2">
        <div>
          <h2 className="text-4xl">What our workshop can make</h2>
          <p className="mt-3 text-steel">Most of what goes into your project is built under one roof, which keeps quality and timing in our hands.</p>
        </div>
        <ul className="space-y-3">
          {CAPABILITIES.map((c) => (
            <li key={c} className="flex gap-3 border border-line bg-white p-4">
              <HardHat size={20} className="mt-0.5 shrink-0 text-amber-dark" aria-hidden="true" />
              <span>{c}</span>
            </li>
          ))}
        </ul>
      </section>

      {/* Workflow timeline: a true sequence, so numbering is meaningful */}
      <section className="bg-concrete-dark py-16">
        <div className="container-x">
          <h2 className="text-4xl sm:text-5xl">How a project runs</h2>
          <ol className="relative mt-10 grid gap-6 md:grid-cols-4">
            {STEPS.map(({ icon: Icon, title, text }, i) => (
              <li key={title} className="relative border-t-4 border-amber bg-white p-6">
                <span className="font-display text-5xl font-bold text-amber-dark">{i + 1}</span>
                <Icon size={26} className="mt-2 text-charcoal" aria-hidden="true" />
                <h3 className="mt-2 text-2xl">{title}</h3>
                <p className="mt-2 text-sm text-steel">{text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="container-x py-16">
        <h2 className="flex items-center gap-3 text-4xl sm:text-5xl">
          <ShieldCheck size={36} className="text-amber-dark" aria-hidden="true" /> Safety and quality standards
        </h2>
        <div className="mt-8 grid gap-6 md:grid-cols-3">
          {STANDARDS.map((s) => (
            <div key={s.title} className="border-l-4 border-amber bg-white p-6">
              <h3 className="text-2xl">{s.title}</h3>
              <p className="mt-2 text-steel">{s.text}</p>
            </div>
          ))}
        </div>
        <div className="mt-10">
          <Link to="/contact" className="btn-primary">Book a site visit</Link>
        </div>
      </section>
    </>
  );
}
