import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import ProjectCard from '../components/ProjectCard';
import ProjectModal from '../components/ProjectModal';
import ProjectSkeletonGrid from '../components/ProjectSkeletonGrid';
import DimensionLine from '../components/DimensionLine';
import { CATEGORIES } from '../data/site';
import { getProjects } from '../services/projectService';

const TABS = [{ key: 'all', label: 'All' }, ...CATEGORIES];

export default function Portfolio() {
  const [params, setParams] = useSearchParams();
  const category = TABS.some((t) => t.key === params.get('category')) ? params.get('category') : 'all';

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [active, setActive] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    getProjects({ category })
      .then((data) => !cancelled && setProjects(data))
      .catch((e) => !cancelled && setError(e.message))
      .finally(() => !cancelled && setLoading(false));
    return () => { cancelled = true; };
  }, [category]);

  const selectTab = (key) => setParams(key === 'all' ? {} : { category: key });

  return (
    <>
      <section className="blueprint-grid bg-charcoal text-concrete">
        <div className="container-x py-16 sm:py-20">
          <h1 className="text-5xl sm:text-6xl">Portfolio</h1>
          <DimensionLine className="mt-4 h-4 w-48 text-amber" />
          <p className="mt-5 max-w-2xl text-lg text-concrete/80">
            Completed work with the materials, locations and client types behind each job. Select a project for the full specification.
          </p>
        </div>
      </section>

      <section className="container-x py-10">
        <div role="tablist" aria-label="Filter projects by category" className="flex flex-wrap gap-2">
          {TABS.map((t) => (
            <button
              key={t.key}
              role="tab"
              aria-selected={category === t.key}
              onClick={() => selectTab(t.key)}
              className={`rounded-sm border px-4 py-2 font-medium transition-colors ${
                category === t.key
                  ? 'border-charcoal bg-charcoal text-concrete'
                  : 'border-line bg-white text-charcoal hover:border-charcoal'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>

        <div className="mt-8" aria-live="polite">
          {loading && <ProjectSkeletonGrid count={6} />}
          {error && <p className="text-red-700" role="alert">{error}</p>}
          {!loading && !error && projects.length === 0 && (
            <p className="text-steel">No projects in this category yet. Check back soon, or ask us about similar work on the quote page.</p>
          )}
          {!loading && (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {projects.map((p) => <ProjectCard key={p.id} project={p} onOpen={setActive} />)}
            </div>
          )}
        </div>
      </section>

      {active && <ProjectModal project={active} onClose={() => setActive(null)} />}
    </>
  );
}
