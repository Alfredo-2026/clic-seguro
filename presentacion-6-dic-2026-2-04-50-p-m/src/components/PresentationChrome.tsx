import { useEffect, useRef } from 'react';
import { SECTIONS, SLIDES } from '../types/presentation';

interface TopBarProps {
  currentIndex: number;
  isIndexOpen: boolean;
  isFullscreen: boolean;
  onSelectSlide: (index: number) => void;
  onToggleIndex: () => void;
  onCloseIndex: () => void;
  onToggleFullscreen: () => void;
}

export function TopBar({
  currentIndex,
  isIndexOpen,
  isFullscreen,
  onSelectSlide,
  onToggleIndex,
  onCloseIndex,
  onToggleFullscreen,
}: TopBarProps) {
  const activeSection = SLIDES[currentIndex]?.section ?? 0;
  const popoverRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!isIndexOpen) return;

    function handlePointerDown(event: MouseEvent) {
      const target = event.target as Node;
      if (
        popoverRef.current &&
        !popoverRef.current.contains(target) &&
        triggerRef.current &&
        !triggerRef.current.contains(target)
      ) {
        onCloseIndex();
      }
    }

    document.addEventListener('mousedown', handlePointerDown);
    return () => document.removeEventListener('mousedown', handlePointerDown);
  }, [isIndexOpen, onCloseIndex]);

  return (
    <header className="w-full max-w-[1220px] mx-auto flex items-center justify-between gap-4 bg-navy rounded-xl px-4 py-2.5 border border-navy-soft text-surface shrink-0">
      {/* Brand Lockup */}
      <button
        type="button"
        onClick={() => onSelectSlide(0)}
        className="flex items-center gap-3 min-w-0 text-left rounded-lg focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cyan"
        title="Ir a la portada"
      >
        <div className="w-8 h-8 rounded-lg bg-tech flex items-center justify-center shrink-0">
          <span className="material-symbols-outlined text-surface text-[20px]">shield_with_heart</span>
        </div>
        <div className="min-w-0">
          <p className="font-headline text-sm tracking-wide text-surface leading-tight truncate">
            CLIC SEGURO
          </p>
          <p className="text-[11px] text-cyan font-mono tracking-wider uppercase truncate">
            Plan de Evaluación · 7 Pasos
          </p>
        </div>
      </button>

      {/* Section Navigation */}
      <nav
        aria-label="Navegación por secciones"
        className="hidden md:flex items-center gap-1.5 bg-navy-deep/70 p-1 rounded-lg border border-navy-soft"
      >
        {SECTIONS.map((section) => {
          const isActive = section.id === activeSection;
          return (
            <button
              key={section.id}
              type="button"
              onClick={() => onSelectSlide(section.startIndex)}
              aria-current={isActive ? 'step' : undefined}
              className={`px-3 py-1.5 rounded-md text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan ${
                isActive
                  ? 'bg-tech text-surface shadow-sm'
                  : 'text-surface/80 hover:text-surface hover:bg-navy-soft/60'
              }`}
            >
              {section.label}
            </button>
          );
        })}
      </nav>

      {/* Index & Fullscreen Controls */}
      <div className="flex items-center gap-2 relative shrink-0">
        <button
          ref={triggerRef}
          type="button"
          onClick={onToggleIndex}
          aria-expanded={isIndexOpen}
          aria-haspopup="true"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-navy-soft hover:bg-tech text-xs font-medium text-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan"
        >
          <span className="material-symbols-outlined text-[16px]">grid_view</span>
          <span>Índice</span>
        </button>

        <button
          type="button"
          onClick={onToggleFullscreen}
          title="Pantalla completa (F)"
          className="flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-tech hover:bg-cyan hover:text-navy text-xs font-medium text-surface transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan"
        >
          <span className="material-symbols-outlined text-[16px]">
            {isFullscreen ? 'fullscreen_exit' : 'fullscreen'}
          </span>
          <span className="hidden sm:inline">
            {isFullscreen ? 'Salir' : 'Pantalla completa'}
          </span>
        </button>

        {/* Slide Index Popover */}
        {isIndexOpen && (
          <div
            ref={popoverRef}
            role="dialog"
            aria-label="Índice de diapositivas"
            className="absolute right-0 top-11 w-80 bg-surface text-ink rounded-xl shadow-2xl border border-line p-3 z-50"
          >
            <div className="flex items-center justify-between pb-2 mb-2 border-b border-line">
              <span className="font-headline text-xs uppercase tracking-wider text-navy">
                Índice de Diapositivas
              </span>
              <button
                type="button"
                onClick={onCloseIndex}
                aria-label="Cerrar índice"
                className="text-ink-muted hover:text-navy p-0.5 rounded cursor-pointer focus-visible:outline-2 focus-visible:outline-tech"
              >
                <span className="material-symbols-outlined text-[18px]">close</span>
              </button>
            </div>
            <div className="max-h-72 overflow-y-auto grid grid-cols-1 gap-1 text-xs pr-0.5">
              {SLIDES.map((slide, idx) => {
                const isActive = idx === currentIndex;
                return (
                  <button
                    key={slide.id}
                    type="button"
                    onClick={() => {
                      onSelectSlide(idx);
                      onCloseIndex();
                    }}
                    className={`text-left px-2.5 py-1.5 rounded-lg flex items-center gap-2 text-navy transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-tech ${
                      isActive
                        ? 'bg-tech-light font-semibold'
                        : 'hover:bg-surface-alt'
                    }`}
                  >
                    <span className="font-mono text-[10px] text-tech font-semibold tabular-nums shrink-0">
                      {String(idx + 1).padStart(2, '0')}
                    </span>
                    <span className="truncate">{slide.title}</span>
                  </button>
                );
              })}
            </div>
          </div>
        )}
      </div>
    </header>
  );
}

interface BottomBarProps {
  currentIndex: number;
  onPrev: () => void;
  onNext: () => void;
  onSelectSlide: (index: number) => void;
}

export function BottomBar({
  currentIndex,
  onPrev,
  onNext,
  onSelectSlide,
}: BottomBarProps) {
  const total = SLIDES.length;
  const currentSlide = SLIDES[currentIndex];
  const progressPercent = ((currentIndex + 1) / total) * 100;

  return (
    <footer className="w-full max-w-[1220px] mx-auto bg-navy rounded-xl px-4 py-2.5 border border-navy-soft flex items-center justify-between gap-4 text-surface shrink-0">
      <button
        type="button"
        onClick={onPrev}
        disabled={currentIndex === 0}
        className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-navy-soft hover:bg-tech disabled:bg-navy-deep disabled:text-surface/40 disabled:pointer-events-none text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan"
      >
        <span className="material-symbols-outlined text-[18px]">arrow_back</span>
        <span>Anterior</span>
      </button>

      {/* Progress Bar + Slide Dots + Counter */}
      <div className="flex-1 flex flex-col gap-1.5 max-w-xl min-w-0">
        <div className="flex items-center justify-between text-[11px] font-mono text-surface/75 gap-2">
          <span className="truncate max-w-[260px]">{currentSlide?.title ?? ''}</span>
          <span className="tabular-nums text-cyan font-semibold shrink-0">
            {String(currentIndex + 1).padStart(2, '0')} / {total}
          </span>
        </div>
        <div className="w-full h-1.5 bg-navy-deep rounded-full overflow-hidden">
          <div
            className="h-full bg-cyan transition-all duration-300"
            style={{ width: `${progressPercent}%` }}
          />
        </div>
        <div className="flex items-center justify-between gap-1 pt-0.5" role="tablist" aria-label="Selector de diapositivas">
          {SLIDES.map((slide, idx) => {
            const isActive = idx === currentIndex;
            return (
              <button
                key={slide.id}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`${idx + 1}. ${slide.title}`}
                title={`${idx + 1}. ${slide.title}`}
                onClick={() => onSelectSlide(idx)}
                className={`h-1.5 flex-1 rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan ${
                  isActive ? 'bg-cyan' : 'bg-navy-soft hover:bg-cyan/70'
                }`}
              />
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-3 shrink-0">
        <span className="hidden lg:inline font-mono text-[10px] text-surface/50 whitespace-nowrap">
          ← → Navegar · F Pantalla completa
        </span>
        <button
          type="button"
          onClick={onNext}
          disabled={currentIndex === total - 1}
          className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg bg-tech hover:bg-cyan hover:text-navy disabled:bg-navy-deep disabled:text-surface/40 disabled:pointer-events-none text-xs font-medium transition-colors whitespace-nowrap shrink-0 cursor-pointer focus-visible:outline-2 focus-visible:outline-cyan"
        >
          <span>Siguiente</span>
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
        </button>
      </div>
    </footer>
  );
}
