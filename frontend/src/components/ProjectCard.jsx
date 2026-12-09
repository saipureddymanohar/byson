import { MapPin } from 'lucide-react';
import { CATEGORY_LABELS } from '../data/site';
import SmartImage from './SmartImage';

export default function ProjectCard({ project, onOpen }) {
  return (
    <button
      type="button"
      onClick={() => onOpen(project)}
      className="group overflow-hidden rounded-sm border border-line bg-white text-left transition-shadow hover:shadow-lg"
    >
      <div className="aspect-[4/3] overflow-hidden bg-charcoal">
        <SmartImage
          src={project.cover_image}
          alt={`${project.title}, cover photo`}
          className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
        />
      </div>
      <div className="p-5">
        <p className="text-sm font-semibold text-amber-dark">{CATEGORY_LABELS[project.category]}</p>
        <h3 className="mt-1 text-2xl">{project.title}</h3>
        {project.location && (
          <p className="mt-2 flex items-center gap-1.5 text-sm text-steel">
            <MapPin size={14} aria-hidden="true" /> {project.location}
          </p>
        )}
      </div>
    </button>
  );
}
