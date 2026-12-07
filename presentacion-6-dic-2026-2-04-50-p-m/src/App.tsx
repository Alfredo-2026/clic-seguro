/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { useCallback, useEffect, useRef, useState } from 'react';
import { BottomBar, TopBar } from './components/PresentationChrome';
import {
  Slide1Cover,
  Slide2Context,
  Slide3WhyEvaluate,
  Slide4ThreeSystems,
} from './components/slides/Section1Slides';
import { Slide5Overview, Slide6Steps1And2 } from './components/slides/Section2Slides';
import {
  Slide7Step3Methods,
  Slide8Step4Prep,
  Slide9Step5Execution,
} from './components/slides/Section3Slides';
import {
  Slide10Step6Analysis,
  Slide11Step7Acceptance,
  Slide12Schedule,
  Slide13Conclusion,
} from './components/slides/Section4Slides';
import { SLIDES } from './types/presentation';

export default function App() {
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isIndexOpen, setIsIndexOpen] = useState(false);
  const [isFullscreen, setIsFullscreen] = useState(false);

  const deckWrapperRef = useRef<HTMLDivElement>(null);
  const touchStartX = useRef<number | null>(null);

  const total = SLIDES.length;

  const goTo = useCallback(
    (index: number) => {
      if (index < 0 || index >= total) return;
      setCurrentIndex(index);
    },
    [total],
  );

  const toggleFullscreen = useCallback(() => {
    const wrapper = deckWrapperRef.current;
    if (!wrapper) return;
    try {
      if (!document.fullscreenElement) {
        wrapper.requestFullscreen?.().catch(() => {});
      } else {
        document.exitFullscreen?.().catch(() => {});
      }
    } catch {
      // Ignore fullscreen errors in restricted iframes
    }
  }, []);

  useEffect(() => {
    const handleFullscreenChange = () => {
      setIsFullscreen(Boolean(document.fullscreenElement));
    };
    document.addEventListener('fullscreenchange', handleFullscreenChange);
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange);
  }, []);

  useEffect(() => {
    const handleKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }

      if (event.key === 'ArrowRight' || event.key === 'PageDown') {
        event.preventDefault();
        goTo(currentIndex + 1);
      } else if (event.key === 'ArrowLeft' || event.key === 'PageUp') {
        event.preventDefault();
        goTo(currentIndex - 1);
      } else if (event.key === 'Home') {
        event.preventDefault();
        goTo(0);
      } else if (event.key === 'End') {
        event.preventDefault();
        goTo(total - 1);
      } else if (event.key === 'f' || event.key === 'F') {
        event.preventDefault();
        toggleFullscreen();
      } else if (event.key === 'Escape' && isIndexOpen) {
        setIsIndexOpen(false);
      }
    };

    document.addEventListener('keydown', handleKeyDown);
    return () => document.removeEventListener('keydown', handleKeyDown);
  }, [currentIndex, total, goTo, toggleFullscreen, isIndexOpen]);

  const renderSlide = () => {
    switch (currentIndex) {
      case 0:
        return <Slide1Cover key={0} />;
      case 1:
        return <Slide2Context key={1} />;
      case 2:
        return <Slide3WhyEvaluate key={2} />;
      case 3:
        return <Slide4ThreeSystems key={3} />;
      case 4:
        return <Slide5Overview key={4} onNavigateSlide={goTo} />;
      case 5:
        return <Slide6Steps1And2 key={5} />;
      case 6:
        return <Slide7Step3Methods key={6} />;
      case 7:
        return <Slide8Step4Prep key={7} />;
      case 8:
        return <Slide9Step5Execution key={8} />;
      case 9:
        return <Slide10Step6Analysis key={9} />;
      case 10:
        return <Slide11Step7Acceptance key={10} />;
      case 11:
        return <Slide12Schedule key={11} />;
      case 12:
        return <Slide13Conclusion key={12} />;
      default:
        return <Slide1Cover key={0} />;
    }
  };

  return (
    <div
      ref={deckWrapperRef}
      className="min-h-screen bg-navy-deep flex flex-col justify-between px-4 py-3 lg:px-8 lg:py-4 gap-3"
    >
      <TopBar
        currentIndex={currentIndex}
        isIndexOpen={isIndexOpen}
        isFullscreen={isFullscreen}
        onSelectSlide={goTo}
        onToggleIndex={() => setIsIndexOpen((prev) => !prev)}
        onCloseIndex={() => setIsIndexOpen(false)}
        onToggleFullscreen={toggleFullscreen}
      />

      {/* 16:9 SLIDE STAGE */}
      <main className="w-full flex-1 flex items-center justify-center">
        <div
          id="slide-stage"
          onTouchStart={(e) => {
            touchStartX.current = e.changedTouches[0]?.clientX ?? null;
          }}
          onTouchEnd={(e) => {
            if (touchStartX.current === null) return;
            const endX = e.changedTouches[0]?.clientX ?? touchStartX.current;
            const delta = endX - touchStartX.current;
            touchStartX.current = null;
            if (Math.abs(delta) > 50) {
              if (delta < 0) goTo(currentIndex + 1);
              else goTo(currentIndex - 1);
            }
          }}
          className={`w-full ${
            isFullscreen ? 'max-w-[1360px] max-h-[calc(100vh-128px)]' : 'max-w-[1220px]'
          } lg:aspect-video min-h-[540px] bg-surface rounded-2xl shadow-2xl overflow-hidden relative border border-navy-soft flex flex-col`}
        >
          {renderSlide()}
        </div>
      </main>

      <BottomBar
        currentIndex={currentIndex}
        onPrev={() => goTo(currentIndex - 1)}
        onNext={() => goTo(currentIndex + 1)}
        onSelectSlide={goTo}
      />
    </div>
  );
}
