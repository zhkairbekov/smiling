import { useCallback, useEffect, useRef, useState } from 'react';
import Lenis from 'lenis';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Header } from './components/Header';
import { Hero } from './components/Hero';
import { About } from './components/About';
import { ActorProfile } from './components/ActorProfile';
import { Showreel } from './components/Showreel';
import { SelectedWorks } from './components/SelectedWorks';
import { Gallery } from './components/Gallery';
import { Contact } from './components/Contact';
import { Footer } from './components/Footer';
import { CustomCursor } from './components/CustomCursor';
import { LoadingAnimation } from './components/LoadingAnimation';
import {
  ACTOR_DATA,
  PREVIEW_ACTOR_DATA,
  hasAnyProfileData,
  hasAnyWorksData,
} from './data/actor';
import { useReducedMotion } from './hooks/useMotionPrefs';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const reducedMotion = useReducedMotion();
  const [introDone, setIntroDone] = useState(reducedMotion);
  const [showreelOpen, setShowreelOpen] = useState(false);
  const lenisRef = useRef<Lenis | null>(null);

  const isPreviewMode =
    typeof window !== 'undefined' &&
    new URLSearchParams(window.location.search).get('preview') === '1';

  const activeActorData = isPreviewMode ? PREVIEW_ACTOR_DATA : ACTOR_DATA;
  const showProfile = hasAnyProfileData(activeActorData);
  const showWorks = hasAnyWorksData(activeActorData);

  const handleIntroComplete = useCallback(() => {
    setIntroDone(true);
  }, []);

  const handleScrollToSection = useCallback(
    (href: string) => {
      const lenis = lenisRef.current;
      if (href === '#top') {
        if (lenis && !reducedMotion) {
          lenis.scrollTo(0, { duration: 1.05 });
        } else {
          window.scrollTo({ top: 0, behavior: reducedMotion ? 'auto' : 'smooth' });
        }
        return;
      }

      const id = href.replace('#', '');
      const target = document.getElementById(id);
      if (!target) return;

      if (lenis && !reducedMotion) {
        lenis.scrollTo(target, { offset: 0, duration: 1.1 });
      } else {
        target.scrollIntoView({ behavior: reducedMotion ? 'auto' : 'smooth' });
      }
    },
    [reducedMotion]
  );

  // Smooth scrolling via Lenis synced cleanly with GSAP ScrollTrigger
  useEffect(() => {
    if (reducedMotion) return;

    const lenis = new Lenis({
      duration: 1.1,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      touchMultiplier: 1.5,
    });
    lenisRef.current = lenis;

    lenis.on('scroll', ScrollTrigger.update);

    const onTick = (time: number) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onTick);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onTick);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, [reducedMotion]);

  return (
    <div className="relative min-h-[100svh] bg-[#080808] text-[#F5F5F5]">
      <LoadingAnimation onComplete={handleIntroComplete} />
      <CustomCursor />
      <div className="film-grain" aria-hidden="true" />

      <Header
        showProfile={showProfile}
        showWorks={showWorks}
        onScrollToSection={handleScrollToSection}
      />

      <main>
        <Hero
          introDone={introDone}
          onWatchShowreel={() => setShowreelOpen(true)}
          onScrollToSection={handleScrollToSection}
        />
        <About />
        <ActorProfile data={activeActorData} />
        <Showreel
          isOpen={showreelOpen}
          onOpen={() => setShowreelOpen(true)}
          onClose={() => setShowreelOpen(false)}
        />
        <SelectedWorks works={activeActorData.works} />
        <Gallery />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}

export default App;
