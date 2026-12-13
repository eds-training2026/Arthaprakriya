import React, { useLayoutEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

import engineeringCampusImg from '../../assets/images/gallery_engineering_campus_1797107321220.jpg';
import libraryResearchImg from '../../assets/images/gallery_library_research_1797107319444.jpg';
import medicalSciencesImg from '../../assets/images/gallery_medical_sciences_1797107321318.jpg';
import managementHallImg from '../../assets/images/gallery_management_hall_1797107321629.jpg';

gsap.registerPlugin(ScrollTrigger);

interface GallerySlide {
  index: string;
  category: string;
  location: string;
  title: string;
  description: string;
  image: string;
  linkTo: string;
  linkLabel: string;
}

const GALLERY_SLIDES: GallerySlide[] = [
  {
    index: '01',
    category: 'Engineering & Technology',
    location: 'Global Partner Institutes',
    title: 'Precision Engineering & Applied Sciences',
    description:
      'Shortlist accredited technical universities with dedicated robotics, computing, and systems laboratories.',
    image: engineeringCampusImg,
    linkTo: '/colleges?category=Engineering',
    linkLabel: 'Explore Engineering Colleges',
  },
  {
    index: '02',
    category: 'Academic Research',
    location: 'Honors & Fellowship Tracks',
    title: 'Research Libraries & Mentored Thesis Pathways',
    description:
      'Structured SOP mentoring, faculty outreach strategy, and scholarship documentation for research programs.',
    image: libraryResearchImg,
    linkTo: '/colleges?category=Technology',
    linkLabel: 'View Research Institutions',
  },
  {
    index: '03',
    category: 'Medical & Life Sciences',
    location: 'Clinical & Pre-Med Guidance',
    title: 'Health Sciences & Clinical Admissions Desk',
    description:
      'Step-by-step counseling for national medical entrance rounds, eligibility verification, and seat allotment.',
    image: medicalSciencesImg,
    linkTo: '/colleges?category=Medical',
    linkLabel: 'Browse Medical Universities',
  },
  {
    index: '04',
    category: 'Management & Strategy',
    location: 'MBA & Executive Tracks',
    title: 'Business Schools & Leadership Cohorts',
    description:
      'CAT and GMAT score positioning, interview readiness, and merit-based financial aid applications.',
    image: managementHallImg,
    linkTo: '/colleges?category=Management',
    linkLabel: 'Explore Management Programs',
  },
];

export const StickyHorizontalGallery: React.FC = () => {
  const sectionRef = useRef<HTMLElement | null>(null);
  const viewportRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const progressBarRef = useRef<HTMLDivElement | null>(null);

  const [activeSlide, setActiveSlide] = useState(1);
  const [reducedMotion, setReducedMotion] = useState(false);

  useLayoutEffect(() => {
    const prefersReduced =
      typeof window !== 'undefined' &&
      window.matchMedia &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    if (prefersReduced) {
      setReducedMotion(true);
      return;
    }

    let ctx: gsap.Context | null = null;
    let rafId = 0;
    let isDisposed = false;
    let cleanupExtras: (() => void) | null = null;

    // Delay initialization slightly so React DOM, Tailwind layout, and image widths settle
    const initTimer = window.setTimeout(() => {
      rafId = window.requestAnimationFrame(() => {
        if (isDisposed) return;

        const sectionEl = sectionRef.current;
        const viewportEl = viewportRef.current;
        const trackEl = trackRef.current;

        if (!sectionEl || !viewportEl || !trackEl) return;

        const getTravelDistance = () => {
          const distance = trackEl.scrollWidth - viewportEl.clientWidth;
          return distance > 0 ? distance : 0;
        };

        // Safety check: only bind ScrollTrigger pinning when horizontal overflow exists
        if (getTravelDistance() <= 8) return;

        ctx = gsap.context(() => {
          gsap.to(trackEl, {
            x: () => -getTravelDistance(),
            ease: 'none',
            scrollTrigger: {
              trigger: sectionEl,
              start: 'top 80px',
              end: () => `+=${Math.max(getTravelDistance(), 360)}`,
              pin: true,
              scrub: 1,
              anticipatePin: 1,
              invalidateOnRefresh: true,
              onUpdate: (self) => {
                const p = self.progress;
                if (progressBarRef.current) {
                  progressBarRef.current.style.transform = `scaleX(${Math.max(0.05, p)})`;
                }
                const nextIndex = Math.min(
                  GALLERY_SLIDES.length,
                  Math.max(1, Math.round(p * (GALLERY_SLIDES.length - 1)) + 1)
                );
                setActiveSlide(nextIndex);
              },
            },
          });
        }, sectionEl);

        ScrollTrigger.refresh();

        let refreshRaf = 0;
        let refreshTimer = 0;
        let lastWindowWidth = window.innerWidth;

        const scheduleRefresh = () => {
          const nextWidth = window.innerWidth;
          if (nextWidth === lastWindowWidth) return;
          lastWindowWidth = nextWidth;

          window.clearTimeout(refreshTimer);
          if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
          refreshTimer = window.setTimeout(() => {
            refreshRaf = window.requestAnimationFrame(() => {
              if (!isDisposed) {
                ScrollTrigger.refresh();
              }
            });
          }, 120);
        };

        window.addEventListener('resize', scheduleRefresh, { passive: true });

        cleanupExtras = () => {
          window.removeEventListener('resize', scheduleRefresh);
          window.clearTimeout(refreshTimer);
          if (refreshRaf) window.cancelAnimationFrame(refreshRaf);
        };
      });
    }, 150);

    return () => {
      isDisposed = true;
      window.clearTimeout(initTimer);
      if (rafId) window.cancelAnimationFrame(rafId);
      if (cleanupExtras) cleanupExtras();
      if (ctx) ctx.revert();
    };
  }, []);

  return (
    <section
      ref={sectionRef}
      aria-label="Academic Environments Showcase Gallery"
      className="border-t border-[#E5E7EB] bg-[#FFFFFF] overflow-hidden"
    >
      <div className="min-h-[calc(100vh-5rem)] flex flex-col justify-center py-10 sm:py-14">
        {/* Gallery Header & Live Progress */}
        <div className="max-w-6xl w-full mx-auto px-4 sm:px-8 pb-6 sm:pb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="flex flex-col gap-2">
            <span className="eyebrow text-xs uppercase tracking-[0.12em]">
              Institution Showcase
            </span>
            <h2 className="text-2xl sm:text-3xl font-bold tracking-tight text-[#000000]">
              Global Academic Environments
            </h2>
          </div>

          <div className="flex flex-col sm:items-end gap-2 min-w-[180px]">
            <div className="flex items-center justify-between sm:justify-end gap-3 text-xs font-semibold tabular-nums">
              <span className="text-[#4B5563] uppercase tracking-[0.08em]">Scroll Gallery</span>
              <span className="text-[#000000]">
                {String(activeSlide).padStart(2, '0')} / {String(GALLERY_SLIDES.length).padStart(2, '0')}
              </span>
            </div>
            <div className="w-full sm:w-44 h-[2px] bg-[#E5E7EB] overflow-hidden">
              <div
                ref={progressBarRef}
                className="w-full h-full bg-[#DC2626] origin-left"
                style={{ transform: reducedMotion ? 'scaleX(1)' : 'scaleX(0.25)' }}
              />
            </div>
          </div>
        </div>

        {/* Horizontal Viewport */}
        <div
          ref={viewportRef}
          className={`w-full ${reducedMotion ? 'overflow-x-auto' : 'overflow-hidden'}`}
        >
          <div
            ref={trackRef}
            className="flex items-stretch gap-6 sm:gap-8 w-max will-change-transform pb-2 px-4 sm:px-8 xl:px-[max(2rem,calc((100vw-72rem)/2+2rem))]"
          >
            {GALLERY_SLIDES.map((slide) => (
              <article
                key={slide.index}
                className="relative w-[82vw] sm:w-[460px] lg:w-[540px] min-h-[360px] sm:aspect-[4/3] shrink-0 overflow-hidden bg-[#111111] border border-[#E5E7EB] flex flex-col justify-between p-5 sm:p-7"
              >
                <img
                  src={slide.image}
                  alt={slide.title}
                  referrerPolicy="no-referrer"
                  className="absolute inset-0 w-full h-full object-cover"
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-black/90 via-black/55 to-black/25"
                />

                <div className="relative z-10 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-2.5">
                    <span className="w-4 h-[2px] bg-[#DC2626] shrink-0" aria-hidden="true" />
                    <span className="text-[11px] text-white font-semibold uppercase tracking-[0.1em]">
                      {slide.category}
                    </span>
                  </div>
                  <span className="px-2 py-0.5 bg-[#DC2626] text-[#FFFFFF] text-xs font-bold tabular-nums">
                    {slide.index}
                  </span>
                </div>

                <div className="relative z-10 flex flex-col gap-3 mt-auto pt-12">
                  <h3 className="text-lg sm:text-2xl font-bold text-[#FFFFFF] leading-snug">
                    {slide.title}
                  </h3>
                  <p className="text-xs sm:text-sm text-neutral-200 leading-relaxed line-clamp-3">
                    {slide.description}
                  </p>
                  <Link
                    to={slide.linkTo}
                    className="mt-1 min-h-[44px] px-4 py-2.5 bg-[#DC2626] border border-[#DC2626] text-[#FFFFFF] hover:bg-[#FFFFFF] hover:text-[#000000] hover:border-[#FFFFFF] text-xs font-semibold w-full flex items-center justify-between transition-colors"
                  >
                    <span>{slide.linkLabel}</span>
                    <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
};
