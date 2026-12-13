import React, { useEffect, useMemo, useRef, useState } from 'react';

interface ScrollJourneyLineProps {
  containerRef: React.RefObject<HTMLDivElement | null>;
}

function getScrollProgress(): number {
  const maxScroll = document.documentElement.scrollHeight - window.innerHeight;
  if (maxScroll <= 0) return 1;
  return Math.min(1, Math.max(0, window.scrollY / maxScroll));
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export const ScrollJourneyLine: React.FC<ScrollJourneyLineProps> = ({ containerRef }) => {
  const [height, setHeight] = useState<number>(1200);
  const pathRef = useRef<SVGPathElement | null>(null);
  const nodeRefs = useRef<(SVGRectElement | null)[]>([]);

  // Measure the Home container height so the SVG path scales 1:1 in pixels without distortion
  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;

    let frameId = 0;
    const updateHeight = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        const nextHeight = Math.max(400, Math.round(el.getBoundingClientRect().height));
        setHeight((prev) => (Math.abs(prev - nextHeight) > 2 ? nextHeight : prev));
      });
    };

    updateHeight();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateHeight);
      observer.observe(el);
      return () => {
        observer.disconnect();
        if (frameId) window.cancelAnimationFrame(frameId);
      };
    }

    window.addEventListener('resize', updateHeight);
    return () => {
      window.removeEventListener('resize', updateHeight);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, [containerRef]);

  // Architectural Swiss orthogonal journey path connecting page sections
  const { pathD, milestones } = useMemo(() => {
    const topY = 24;
    const bottomY = Math.max(topY + 120, height - 24);
    const span = bottomY - topY;

    const y1 = Math.round(topY + span * 0.28);
    const y2 = Math.round(topY + span * 0.56);
    const y3 = Math.round(topY + span * 0.84);

    const d = [
      `M 6 ${topY}`,
      `L 6 ${y1 - 24}`,
      `L 18 ${y1 - 24}`,
      `L 18 ${y1 + 24}`,
      `L 6 ${y1 + 24}`,
      `L 6 ${y2 - 24}`,
      `L 18 ${y2 - 24}`,
      `L 18 ${y2 + 24}`,
      `L 6 ${y2 + 24}`,
      `L 6 ${y3 - 24}`,
      `L 18 ${y3 - 24}`,
      `L 18 ${y3 + 24}`,
      `L 6 ${y3 + 24}`,
      `L 6 ${bottomY}`,
    ].join(' ');

    return {
      pathD: d,
      milestones: [
        { x: 6, y: topY, threshold: 0 },
        { x: 18, y: y1, threshold: 0.28 },
        { x: 18, y: y2, threshold: 0.56 },
        { x: 18, y: y3, threshold: 0.84 },
        { x: 6, y: bottomY, threshold: 0.98 },
      ],
    };
  }, [height]);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const len = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${len}`;

    const reduced = prefersReducedMotion();

    const applyProgress = () => {
      const progress = reduced ? 1 : getScrollProgress();
      pathEl.style.strokeDashoffset = `${len * (1 - progress)}`;

      milestones.forEach((m, idx) => {
        const node = nodeRefs.current[idx];
        if (!node) return;
        const active = progress >= m.threshold;
        node.setAttribute('fill', active ? '#DC2626' : '#FFFFFF');
        node.setAttribute('stroke', active ? '#DC2626' : '#E5E7EB');
      });
    };

    applyProgress();
    if (reduced) return;

    let rafId = 0;
    const onScrollOrResize = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyProgress();
      });
    };

    window.addEventListener('scroll', onScrollOrResize, { passive: true });
    window.addEventListener('resize', onScrollOrResize, { passive: true });

    return () => {
      window.removeEventListener('scroll', onScrollOrResize);
      window.removeEventListener('resize', onScrollOrResize);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathD, milestones]);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none hidden md:block absolute top-0 bottom-0 left-2 xl:left-[max(1rem,calc(50%-38.5rem))] w-6 z-20"
    >
      <svg
        width="24"
        height={height}
        viewBox={`0 0 24 ${height}`}
        fill="none"
        className="block w-6 h-full"
      >
        <path d={pathD} stroke="#E5E7EB" strokeWidth="2" strokeLinecap="square" />
        <path
          ref={pathRef}
          d={pathD}
          stroke="#DC2626"
          strokeWidth="2"
          strokeLinecap="square"
        />
        {milestones.map((m, idx) => (
          <rect
            key={`${m.y}-${idx}`}
            ref={(el) => {
              nodeRefs.current[idx] = el;
            }}
            x={m.x - 3}
            y={m.y - 3}
            width="6"
            height="6"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
};

export const ScrollHorizontalConnector: React.FC = () => {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const [width, setWidth] = useState<number>(720);
  const pathRef = useRef<SVGPathElement | null>(null);
  const dotRefs = useRef<(SVGRectElement | null)[]>([]);

  useEffect(() => {
    const el = wrapperRef.current;
    if (!el) return;

    let frameId = 0;
    const updateWidth = () => {
      if (frameId) window.cancelAnimationFrame(frameId);
      frameId = window.requestAnimationFrame(() => {
        const w = Math.max(240, Math.round(el.getBoundingClientRect().width));
        setWidth((prev) => (prev !== w ? w : prev));
      });
    };

    updateWidth();

    if (typeof ResizeObserver !== 'undefined') {
      const observer = new ResizeObserver(updateWidth);
      observer.observe(el);
      return () => {
        observer.disconnect();
        if (frameId) window.cancelAnimationFrame(frameId);
      };
    }

    window.addEventListener('resize', updateWidth);
    return () => {
      window.removeEventListener('resize', updateWidth);
      if (frameId) window.cancelAnimationFrame(frameId);
    };
  }, []);

  const { pathD, nodes } = useMemo(() => {
    const startX = 6;
    const endX = Math.max(startX + 120, width - 6);
    const span = endX - startX;
    const s1 = Math.round(startX + span * 0.32);
    const s2 = Math.round(startX + span * 0.68);
    const midX = Math.round(startX + span * 0.5);

    return {
      pathD: `M ${startX} 12 L ${s1} 12 L ${s1 + 8} 4 L ${s2 - 8} 4 L ${s2} 12 L ${endX} 12`,
      nodes: [
        { x: startX, y: 12, threshold: 0.02 },
        { x: midX, y: 4, threshold: 0.5 },
        { x: endX, y: 12, threshold: 0.96 },
      ],
    };
  }, [width]);

  useEffect(() => {
    const pathEl = pathRef.current;
    if (!pathEl) return;

    const len = pathEl.getTotalLength();
    pathEl.style.strokeDasharray = `${len}`;

    const reduced = prefersReducedMotion();

    const applyProgress = () => {
      const raw = getScrollProgress();
      const mapped = reduced ? 1 : Math.min(1, Math.max(0, raw / 0.45));
      pathEl.style.strokeDashoffset = `${len * (1 - mapped)}`;

      nodes.forEach((node, idx) => {
        const rect = dotRefs.current[idx];
        if (!rect) return;
        const active = mapped >= node.threshold;
        rect.setAttribute('fill', active ? '#DC2626' : '#FFFFFF');
        rect.setAttribute('stroke', active ? '#DC2626' : '#E5E7EB');
      });
    };

    applyProgress();
    if (reduced) return;

    let rafId = 0;
    const onScroll = () => {
      if (rafId) return;
      rafId = window.requestAnimationFrame(() => {
        rafId = 0;
        applyProgress();
      });
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      if (rafId) window.cancelAnimationFrame(rafId);
    };
  }, [pathD, nodes]);

  return (
    <div ref={wrapperRef} aria-hidden="true" className="w-full mb-4">
      <svg
        width={width}
        height="18"
        viewBox={`0 0 ${width} 18`}
        fill="none"
        className="w-full h-[18px] block"
      >
        <path d={pathD} stroke="#E5E7EB" strokeWidth="1.5" strokeLinecap="square" />
        <path ref={pathRef} d={pathD} stroke="#DC2626" strokeWidth="2" strokeLinecap="square" />
        {nodes.map((node, idx) => (
          <rect
            key={idx}
            ref={(el) => {
              dotRefs.current[idx] = el;
            }}
            x={node.x - 3}
            y={node.y - 3}
            width="6"
            height="6"
            fill="#FFFFFF"
            stroke="#E5E7EB"
            strokeWidth="1.5"
          />
        ))}
      </svg>
    </div>
  );
};
