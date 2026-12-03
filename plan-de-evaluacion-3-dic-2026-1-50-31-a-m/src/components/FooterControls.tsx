import { SECTION_META } from '../data/presentationData';
import { MaterialIcon } from './MaterialIcon';

interface FooterControlsProps {
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
}

export function FooterControls({ currentIndex, onPrev, onNext }: FooterControlsProps) {
  const totalSections = SECTION_META.length;
  const isFirst = currentIndex === 0;
  const isLast = currentIndex === totalSections - 1;

  return (
    <footer className="lg:sticky lg:bottom-0 z-20 bg-light-surface border-t border-light-outline-subtle px-gutter-md lg:px-gutter-xl py-gutter-sm">
      <div className="max-w-6xl mx-auto flex items-center justify-between gap-gutter-md">
        <button
          type="button"
          onClick={onPrev}
          disabled={isFirst}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded border border-light-outline bg-light-surface text-light-on-surface-strong hover:bg-light-surface-muted disabled:bg-light-surface-muted disabled:text-light-on-surface-muted disabled:border-light-outline-subtle disabled:pointer-events-none transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
        >
          <MaterialIcon name="arrow_back" className="text-title-lg" />
          <span className="font-label text-label-lg">Anterior</span>
        </button>

        <p className="hidden sm:block font-body text-body-md text-light-on-surface-muted truncate">
          Plan de Evaluación de Interfaces – Clic Seguro
        </p>

        <button
          type="button"
          onClick={onNext}
          disabled={isLast}
          className="inline-flex items-center gap-gutter-xs px-gutter-md py-gutter-sm rounded bg-light-primary text-light-on-primary hover:bg-tech-blue disabled:opacity-40 disabled:pointer-events-none transition-colors duration-state-change cursor-pointer whitespace-nowrap shrink-0"
        >
          <span className="font-label text-label-lg">Siguiente</span>
          <MaterialIcon name="arrow_forward" className="text-title-lg" />
        </button>
      </div>
    </footer>
  );
}
