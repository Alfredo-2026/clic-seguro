import { useCallback, useEffect, useState } from 'react';
import { FooterControls } from './components/FooterControls';
import { Sidebar } from './components/Sidebar';
import { TopControlBar } from './components/TopControlBar';
import {
  ConclusionesSection,
  EscenariosIntegradosSection,
} from './components/sections/ClosingSections';
import {
  ContextualizacionSection,
  PortadaSection,
  TresInterfacesSection,
} from './components/sections/IntroSections';
import {
  EjecucionAnalisisSection,
  MejorasRepeticionSection,
  PreparacionSection,
} from './components/sections/StepsFiveToSevenSections';
import {
  CriteriosIndicadoresSection,
  MetodosSection,
  ObjetivosSection,
  UsuariosTareasSection,
} from './components/sections/StepsOneToFourSections';
import { SECTION_META } from './data/presentationData';

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [focusMode, setFocusMode] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const totalSections = SECTION_META.length;

  const goToSection = useCallback(
    (index: number) => {
      if (index >= 0 && index < totalSections) {
        setCurrentIndex(index);
        setMobileSidebarOpen(false);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    },
    [totalSections],
  );

  const nextSection = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev < totalSections - 1) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return prev + 1;
      }
      return prev;
    });
  }, [totalSections]);

  const prevSection = useCallback(() => {
    setCurrentIndex((prev) => {
      if (prev > 0) {
        window.scrollTo({ top: 0, behavior: 'smooth' });
        return prev - 1;
      }
      return prev;
    });
  }, []);

  const toggleFullscreen = useCallback(() => {
    try {
      if (!document.fullscreenElement) {
        if (document.documentElement.requestFullscreen) {
          void document.documentElement.requestFullscreen();
        }
      } else if (document.exitFullscreen) {
        void document.exitFullscreen();
      }
    } catch {
      // Graceful fallback in sandboxed iframe
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => {
      document.removeEventListener('fullscreenchange', handleFullscreenChange);
    };
  }, []);

  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.altKey || e.ctrlKey || e.metaKey) return;
      const target = e.target as HTMLElement | null;
      if (
        target &&
        (target.tagName === 'INPUT' ||
          target.tagName === 'TEXTAREA' ||
          target.isContentEditable)
      ) {
        return;
      }

      if (e.key === 'ArrowRight') {
        e.preventDefault();
        nextSection();
      } else if (e.key === 'ArrowLeft') {
        e.preventDefault();
        prevSection();
      } else if (e.key === 'Escape' && mobileSidebarOpen) {
        setMobileSidebarOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, [nextSection, prevSection, mobileSidebarOpen]);

  const renderSection = () => {
    switch (currentIndex) {
      case 0:
        return <PortadaSection key={0} onGoToSection={goToSection} />;
      case 1:
        return <ContextualizacionSection key={1} />;
      case 2:
        return <TresInterfacesSection key={2} />;
      case 3:
        return <ObjetivosSection key={3} />;
      case 4:
        return <UsuariosTareasSection key={4} />;
      case 5:
        return <CriteriosIndicadoresSection key={5} />;
      case 6:
        return <MetodosSection key={6} />;
      case 7:
        return <PreparacionSection key={7} />;
      case 8:
        return <EjecucionAnalisisSection key={8} />;
      case 9:
        return <MejorasRepeticionSection key={9} />;
      case 10:
        return <EscenariosIntegradosSection key={10} />;
      case 11:
        return <ConclusionesSection key={11} onGoToSection={goToSection} />;
      default:
        return <PortadaSection key={0} onGoToSection={goToSection} />;
    }
  };

  return (
    <div id="app-shell" className="min-h-screen flex flex-col lg:flex-row">
      <Sidebar
        currentIndex={currentIndex}
        mobileOpen={mobileSidebarOpen}
        focusMode={focusMode}
        onSelectSection={goToSection}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="flex-1 flex flex-col min-w-0">
        <TopControlBar
          currentIndex={currentIndex}
          focusMode={focusMode}
          isFullscreen={isFullscreen}
          onOpenMobileSidebar={() => setMobileSidebarOpen(true)}
          onToggleFocusMode={() => setFocusMode((prev) => !prev)}
          onToggleFullscreen={toggleFullscreen}
          onSelectSection={goToSection}
        />

        <main className="flex-1 p-gutter-md lg:p-gutter-xl">
          <div className="max-w-6xl mx-auto">{renderSection()}</div>
        </main>

        <FooterControls
          currentIndex={currentIndex}
          onPrev={prevSection}
          onNext={nextSection}
        />
      </div>
    </div>
  );
}
