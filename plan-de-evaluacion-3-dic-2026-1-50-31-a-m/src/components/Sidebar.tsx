import { SECTION_META } from '../data/presentationData';
import { MaterialIcon } from './MaterialIcon';

interface SidebarProps {
  currentIndex: number;
  mobileOpen: boolean;
  focusMode: boolean;
  onSelectSection: (index: number) => void;
  onCloseMobile: () => void;
}

export function Sidebar({
  currentIndex,
  mobileOpen,
  focusMode,
  onSelectSection,
  onCloseMobile,
}: SidebarProps) {
  const introSections = SECTION_META.filter((s) => s.group === 'intro');
  const stepSections = SECTION_META.filter((s) => s.group === 'steps');
  const closingSections = SECTION_META.filter((s) => s.group === 'closing');

  const renderNavButton = (item: (typeof SECTION_META)[number]) => {
    const isActive = item.index === currentIndex;
    return (
      <button
        key={item.index}
        type="button"
        onClick={() => onSelectSection(item.index)}
        className={`flex items-center gap-gutter-sm px-gutter-sm py-gutter-sm rounded text-left transition-colors duration-state-change cursor-pointer ${
          isActive
            ? 'bg-turquoise text-navy-deep'
            : 'text-light-on-primary/80 hover:bg-tech-blue/40'
        }`}
      >
        <span className="font-mono text-mono-sm tabular-nums w-5 shrink-0">{item.code}</span>
        <span className="font-label text-label-lg">{item.navLabel}</span>
      </button>
    );
  };

  return (
    <>
      {/* Mobile Drawer Backdrop */}
      {mobileOpen && (
        <div
          className="fixed inset-0 bg-navy-deep/50 z-30 lg:hidden"
          onClick={onCloseMobile}
          aria-hidden="true"
        />
      )}

      {/* Sidebar Navigation */}
      <aside
        id="presentation-sidebar"
        className={`fixed lg:sticky top-0 left-0 z-40 w-72 min-h-screen lg:h-screen lg:overflow-y-auto bg-navy-deep text-light-on-primary flex flex-col justify-between shrink-0 transform transition-transform duration-section-enter ease-section-enter ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        } ${focusMode ? 'lg:hidden' : ''}`}
      >
        <div className="p-gutter-lg flex flex-col gap-gutter-lg">
          {/* Brand Header */}
          <div className="flex items-center justify-between gap-gutter-sm pb-gutter-md border-b border-light-on-primary/15">
            <div className="flex items-center gap-gutter-sm">
              <div className="w-9 h-9 rounded bg-turquoise flex items-center justify-center text-navy-deep shrink-0">
                <MaterialIcon name="sensors" className="text-title-lg" />
              </div>
              <div>
                <p className="font-headline text-title-md text-light-on-primary leading-tight">
                  Clic Seguro
                </p>
                <p className="font-label text-label-sm text-turquoise-soft">
                  Plan de Evaluación
                </p>
              </div>
            </div>
            <button
              type="button"
              className="lg:hidden p-gutter-xs rounded text-light-on-primary/80 hover:text-light-on-primary cursor-pointer"
              onClick={onCloseMobile}
              aria-label="Cerrar menú"
            >
              <MaterialIcon name="close" className="text-title-lg" />
            </button>
          </div>

          {/* Navigation List */}
          <nav aria-label="Secciones de la presentación" className="flex flex-col gap-gutter-xs">
            {introSections.map(renderNavButton)}

            <div className="pt-gutter-sm pb-gutter-xs px-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider text-turquoise-soft">
                Plan en 7 Pasos
              </span>
            </div>

            {stepSections.map(renderNavButton)}

            <div className="pt-gutter-sm pb-gutter-xs px-gutter-sm">
              <span className="font-label text-label-sm uppercase tracking-wider text-turquoise-soft">
                Cierre Sistémico
              </span>
            </div>

            {closingSections.map(renderNavButton)}
          </nav>
        </div>

        {/* Sidebar Footer Hint */}
        <div className="p-gutter-lg border-t border-light-on-primary/15">
          <p className="font-body text-body-md text-light-on-primary/70">
            Usa las flechas <span className="font-mono text-mono-sm text-turquoise-soft">←</span>{' '}
            <span className="font-mono text-mono-sm text-turquoise-soft">→</span> para avanzar entre diapositivas.
          </p>
        </div>
      </aside>
    </>
  );
}
