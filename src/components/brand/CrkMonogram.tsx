'use client';

import { useEffect, useRef } from 'react';
import gsap from 'gsap';

interface CrkMonogramProps {
  className?: string;
  size?: number;
  animateDraw?: boolean;
  tone?: 'light' | 'dark';
}

/**
 * Architectural CRK Monogram — geometric colonnade frame & interlocking C-R-K
 * linework without generic scales, gavels, or shields.
 */
export function CrkMonogram({
  className = '',
  size = 44,
  animateDraw = false,
  tone = 'dark',
}: CrkMonogramProps) {
  const svgRef = useRef<SVGSVGElement>(null);

  useEffect(() => {
    if (!animateDraw || !svgRef.current) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const paths = svgRef.current.querySelectorAll<SVGGeometryElement>('.monogram-stroke');
    const ctx = gsap.context(() => {
      paths.forEach((el) => {
        const len = el.getTotalLength ? el.getTotalLength() : 160;
        gsap.set(el, { strokeDasharray: len, strokeDashoffset: len });
      });
      gsap.to(paths, {
        strokeDashoffset: 0,
        duration: 1.1,
        stagger: 0.07,
        ease: 'power3.out',
      });
    }, svgRef);

    return () => ctx.revert();
  }, [animateDraw]);

  const strokePrimary = tone === 'light' ? '#F8F7F4' : '#21152F';
  const strokeAccent = '#7442B5';
  const strokeSubtle =
    tone === 'light' ? 'rgba(220, 210, 235, 0.45)' : 'rgba(116, 66, 181, 0.35)';

  return (
    <svg
      ref={svgRef}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className={className}
      aria-label="CRK Law Chambers Monogram"
      role="img"
    >
      {/* Outer architectural lintel & plinth */}
      <line
        x1="8"
        y1="8"
        x2="56"
        y2="8"
        stroke={strokePrimary}
        strokeWidth="1.35"
        className="monogram-stroke"
      />
      <line
        x1="8"
        y1="56"
        x2="56"
        y2="56"
        stroke={strokePrimary}
        strokeWidth="1.35"
        className="monogram-stroke"
      />
      {/* Left & Right subtle colonnade hairlines */}
      <line
        x1="10"
        y1="12"
        x2="10"
        y2="52"
        stroke={strokeSubtle}
        strokeWidth="0.95"
        className="monogram-stroke"
      />
      <line
        x1="54"
        y1="12"
        x2="54"
        y2="52"
        stroke={strokeSubtle}
        strokeWidth="0.95"
        className="monogram-stroke"
      />

      {/* Architectural C */}
      <path
        d="M27 21C24.5 18.8 20.4 18.8 17.8 21.4C15.1 24.1 15.1 39.9 17.8 42.6C20.4 45.2 24.5 45.2 27 43"
        stroke={strokePrimary}
        strokeWidth="1.6"
        strokeLinecap="square"
        className="monogram-stroke"
      />

      {/* Central Pillar + R */}
      <path
        d="M31 44V20H37.2C40.1 20 42 21.7 42 24.8C42 27.9 40.1 29.6 37.2 29.6H31M36.5 29.6L42.5 44"
        stroke={strokePrimary}
        strokeWidth="1.6"
        strokeLinecap="square"
        strokeLinejoin="miter"
        className="monogram-stroke"
      />

      {/* Architectural K with Royal Purple structural diagonal */}
      <line
        x1="46"
        y1="20"
        x2="46"
        y2="44"
        stroke={strokePrimary}
        strokeWidth="1.6"
        className="monogram-stroke"
      />
      <path
        d="M52 20L46 31.5L52.5 44"
        stroke={strokeAccent}
        strokeWidth="1.75"
        strokeLinecap="square"
        strokeLinejoin="miter"
        className="monogram-stroke"
      />
    </svg>
  );
}
