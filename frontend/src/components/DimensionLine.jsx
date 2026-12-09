// Architectural dimension line: two end ticks and a drawn span. Decorative.
export default function DimensionLine({ className = '', animate = false }) {
  return (
    <svg viewBox="0 0 400 20" className={className} aria-hidden="true" preserveAspectRatio="none">
      <path d="M2 2v16M398 2v16" stroke="currentColor" strokeWidth="2" />
      <path d="M2 10H398" stroke="currentColor" strokeWidth="2" className={animate ? 'dimension-draw' : ''} />
      <path d="M2 10l10-5M2 10l10 5M398 10l-10-5M398 10l-10 5" stroke="currentColor" strokeWidth="2" fill="none" />
    </svg>
  );
}
