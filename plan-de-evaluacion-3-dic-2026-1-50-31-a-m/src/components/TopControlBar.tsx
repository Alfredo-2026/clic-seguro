import { SECTION_META, SEVEN_STEP_TABS } from '../data/presentationData';
import { MaterialIcon } from './MaterialIcon';

interface TopControlBarProps {
  currentIndex: number;
  focusMode: boolean;
  isFullscreen: boolean;
  onOpenMobileSidebar: () => void;
  onToggleFocusMode: () => void;
  onToggleFullscreen: () => void;
  onSelectSection: (index: number) => void;
}

export function TopControlBar({
  currentIndex,
  focusMode,
  isFullscreen,
  onOpenMobileSidebar,
  onToggleFocusMode,
  onToggleFullscreen,
  onSelectSection,
}: TopControlBarProps) {
  const totalSections = SECTION_META.length;
  const activeMeta = SECTION_META[currentIndex];
  const progressRatio = (currentIndex + 1) / totalSections;
  const showSevenStepsStrip = currentIndex >= 3 && currentIndex <= 9;

  return (
    <>
      <header className="sticky top-0 z-20 bg-light-surface border-b border-light-outline-subtle">
        <div className="px-gutter-md lg:px-gutter-xl py-gutter-sm flex items-center justify-between gap-gutter-md">
          <div className="flex items-center gap-gutter-sm min-w-0">
            <button
              type="button"
              className="lg:hidden p-gutter-xs rounded border border-light-outline-subtle text-light-on-surface-strong hover:bg-light-surface-muted cursor-pointer"
              onClick={onOpenMobileSidebar}
              aria-label="Abrir navegación"
            >
              <MaterialIcon name="menu" className="text-title-lg" />
            </button>
            <div className="min-w-0">
              <p className="font-label text-label-sm text-tech-blue truncate">
                {activeMeta.eyebrow}
              </p>
              <h2 className="font-headline text-title-md text-light-on-surface-strong truncate">
                {activeMeta.title}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-gutter-sm shrink-0">
            <span className="font-mono text-mono-sm text-light-on-surface-muted tabular-nums px-gutter-sm py-gutter-xs rounded bg-light-surface-muted whitespace-nowrap shrink-0">
              {currentIndex + 1} / {totalSections}
            </span>

            <button
              type="button"
              onClick={onToggleFocusMode}
              aria-label="Modo exposición sin distracciones"
              aria-pressed={focusMode}
              title="Modo exposición"
              className={`hidden lg:inline-flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border transition-colors duration-state-change whitespace-nowrap shrink-0 cursor-pointer ${
                focusMode
                  ? 'bg-turquoise-tint border-turquoise text-turquoise-dark'
                  : 'border-light-outline-subtle bg-light-surface text-light-on-surface-strong hover:bg-light-surface-muted'
              }`}
            >
              <MaterialIcon name="center_focus_strong" className="text-title-lg" />
              <span className="font-label text-label-sm">Exposición</span>
            </button>

            <button
              type="button"
              onClick={onToggleFullscreen}
              aria-label="Pantalla completa"
              title="Pantalla completa"
              className="inline-flex items-center justify-center p-gutter-xs rounded border border-light-outline-subtle bg-light-surface text-light-on-surface-strong hover:bg-light-surface-muted transition-colors duration-state-change shrink-0 cursor-pointer"
            >
              <MaterialIcon
                name={isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
                className="text-title-lg"
              />
            </button>
          </div>
        </div>

        {/* Continuous Progress Bar */}
        <div className="w-full h-1 bg-light-surface-muted">
          <div
            className="h-1 bg-turquoise transition-transform duration-section-enter origin-left"
            style={{ width: '100%', transform: `scaleX(${progressRatio.toFixed(4)})` }}
          />
        </div>
      </header>

      {/* Interactive 7-Step Timeline Strip (Visible on Steps 1-7: indices 3..9) */}
      {showSevenStepsStrip && (
        <div className="bg-light-surface border-b border-light-outline-subtle px-gutter-md lg:px-gutter-xl py-gutter-sm">
          <div className="max-w-6xl mx-auto">
            <div
              role="tablist"
              aria-label="Recorrido del Plan de Evaluación en 7 Pasos"
              className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-7 gap-gutter-xs"
            >
              {SEVEN_STEP_TABS.map((tab) => {
                const isSelected = tab.index === currentIndex;
                return (
                  <button
                    key={tab.index}
                    type="button"
                    role="tab"
                    aria-selected={isSelected}
                    onClick={() => onSelectSection(tab.index)}
                    className={`flex items-center gap-gutter-xs px-gutter-sm py-gutter-xs rounded border text-left transition-colors duration-state-change cursor-pointer ${
                      isSelected
                        ? 'bg-navy-deep text-light-on-primary border-navy-deep'
                        : 'bg-light-surface-muted text-light-on-surface border-light-outline-subtle hover:border-light-outline'
                    }`}
                  >
                    <span className="font-mono text-mono-sm tabular-nums">{tab.stepNumber}</span>
                    <span className="font-label text-label-sm truncate">{tab.label}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      )}
    </>
  );
}
