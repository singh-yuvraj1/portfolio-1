import { useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';

const FLOATING_TECH_ITEMS = [
  {
    id: 'react',
    label: 'React',
    color: '#61DAFB',
    pos: { left: '8%', top: '12%' },
    size: 'w-12 h-12 sm:w-14 sm:h-14',
    driftX: [0, 14, -10, 8, 0],
    driftY: [0, -16, -6, 12, 0],
    rotate: [-4, 6, -2, 4, -4],
    duration: 7.4,
    delay: 0.1,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7" fill="none">
        <circle cx="12" cy="12" r="2.1" fill="#61DAFB" />
        <ellipse cx="12" cy="12" rx="10" ry="4.2" stroke="#61DAFB" strokeWidth="1.4" />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          stroke="#61DAFB"
          strokeWidth="1.4"
          transform="rotate(60 12 12)"
        />
        <ellipse
          cx="12"
          cy="12"
          rx="10"
          ry="4.2"
          stroke="#61DAFB"
          strokeWidth="1.4"
          transform="rotate(120 12 12)"
        />
      </svg>
    )
  },
  {
    id: 'javascript',
    label: 'JavaScript',
    color: '#F7DF1E',
    pos: { left: '34%', top: '6%' },
    size: 'w-11 h-11 sm:w-12 sm:h-12',
    driftX: [0, -12, 10, -6, 0],
    driftY: [0, 14, -12, 8, 0],
    rotate: [3, -5, 4, -2, 3],
    duration: 6.2,
    delay: 0.25,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <rect x="2" y="2" width="20" height="20" rx="4" fill="#F7DF1E" />
        <path
          d="M10.5 16.4c0 1.4-.8 2.1-2.1 2.1-.9 0-1.5-.4-1.9-1.1l1.2-.8c.2.4.4.6.8.6.4 0 .6-.2.6-.8v-4.9h1.4v4.9zm5.8.2c0 1.3-.9 1.9-2.4 1.9-1.2 0-2-.5-2.5-1.3l1.2-.8c.3.5.7.8 1.3.8.6 0 1-.2 1-.6 0-.4-.3-.6-1.1-.9l-.5-.2c-1.2-.5-1.9-1.1-1.9-2.2 0-1.1.9-1.9 2.2-1.9 1 0 1.7.4 2.2 1.1l-1.1.7c-.3-.4-.6-.6-1.1-.6-.5 0-.8.2-.8.6 0 .4.2.5.9.8l.5.2c1.4.6 2.1 1.1 2.1 2.4z"
          fill="#0B0C0F"
        />
      </svg>
    )
  },
  {
    id: 'python',
    label: 'Python',
    color: '#3776AB',
    pos: { left: '62%', top: '14%' },
    size: 'w-12 h-12 sm:w-14 sm:h-14',
    driftX: [0, 10, -14, 6, 0],
    driftY: [0, -12, 10, -14, 0],
    rotate: [-3, 5, -6, 2, -3],
    duration: 7.9,
    delay: 0.35,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7" fill="none">
        <path
          d="M11.9 3c-3.1 0-2.9 1.4-2.9 1.4v1.5h3v.5H7.8S5 6.1 5 9.8c0 3.7 2.4 3.6 2.4 3.6h1.4v-1.7s-.1-2.4 2.3-2.4h3.9s2.2 0 2.2-2.1V4.8S17.5 3 11.9 3zm-1.6 1.1a.65.65 0 1 1 0 1.3.65.65 0 0 1 0-1.3z"
          fill="#3776AB"
        />
        <path
          d="M12.1 21c3.1 0 2.9-1.4 2.9-1.4v-1.5h-3v-.5h4.2S19 17.9 19 14.2c0-3.7-2.4-3.6-2.4-3.6h-1.4v1.7s.1 2.4-2.3 2.4H9s-2.2 0-2.2 2.1v2.4S6.5 21 12.1 21zm1.6-1.1a.65.65 0 1 1 0-1.3.65.65 0 0 1 0 1.3z"
          fill="#FFD43B"
        />
      </svg>
    )
  },
  {
    id: 'nodejs',
    label: 'Node.js',
    color: '#339933',
    pos: { left: '84%', top: '8%' },
    size: 'w-11 h-11 sm:w-12 sm:h-12',
    driftX: [0, -14, 8, -10, 0],
    driftY: [0, 12, -14, 6, 0],
    rotate: [4, -6, 3, -4, 4],
    duration: 6.8,
    delay: 0.45,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <path
          d="M12 2.5 20.2 7.2v9.6L12 21.5l-8.2-4.7V7.2L12 2.5z"
          stroke="#4ADE80"
          strokeWidth="1.6"
          fill="rgba(51,153,51,0.18)"
        />
        <path
          d="M9.6 14.7V9.3l4.8 5.4V9.3"
          stroke="#4ADE80"
          strokeWidth="1.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  },
  {
    id: 'tailwind',
    label: 'Tailwind CSS',
    color: '#06B6D4',
    pos: { left: '20%', top: '44%' },
    size: 'w-11 h-11 sm:w-[52px] sm:h-[52px]',
    driftX: [0, 16, -8, 10, 0],
    driftY: [0, 12, -14, -6, 0],
    rotate: [-5, 4, -3, 5, -5],
    duration: 8.3,
    delay: 0.2,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <path
          d="M12 6.5c-2.7 0-4.4 1.3-5 4 1-.9 2.1-1.3 3.4-.9.7.2 1.2.7 1.8 1.3.9.9 2 2 4.3 2 2.7 0 4.4-1.3 5-4-1 .9-2.1 1.3-3.4.9-.7-.2-1.2-.7-1.8-1.3-.9-.9-2-2-4.3-2zm-5 6.8c-2.7 0-4.4 1.3-5 4 1-.9 2.1-1.3 3.4-.9.7.2 1.2.7 1.8 1.3.9.9 2 2 4.3 2 2.7 0 4.4-1.3 5-4-1 .9-2.1 1.3-3.4.9-.7-.2-1.2-.7-1.8-1.3-.9-.9-2-2-4.3-2z"
          fill="#22D3EE"
        />
      </svg>
    )
  },
  {
    id: 'mongodb',
    label: 'MongoDB',
    color: '#34D399',
    pos: { left: '49%', top: '38%' },
    size: 'w-12 h-12 sm:w-14 sm:h-14',
    driftX: [0, -10, 15, -8, 0],
    driftY: [0, -15, 8, 12, 0],
    rotate: [2, -5, 6, -3, 2],
    duration: 7.1,
    delay: 0.4,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6 sm:w-7 sm:h-7" fill="none">
        <path
          d="M12 2.6c-.4 1.4-4.6 5.2-4.6 10.1 0 3.7 2.2 6.2 4 7.4l.6 1.7.6-1.7c1.8-1.2 4-3.7 4-7.4 0-4.9-4.2-8.7-4.6-10.1z"
          fill="#34D399"
          fillOpacity="0.9"
        />
        <path d="M12 5.2v15.4" stroke="#0B0C0F" strokeWidth="1.2" strokeLinecap="round" />
      </svg>
    )
  },
  {
    id: 'threejs',
    label: 'Three.js',
    color: '#E5C37A',
    pos: { left: '76%', top: '42%' },
    size: 'w-12 h-12 sm:w-[52px] sm:h-[52px]',
    driftX: [0, -15, 9, -6, 0],
    driftY: [0, 14, -10, 15, 0],
    rotate: [0, 18, -12, 8, 0],
    duration: 8.6,
    delay: 0.5,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <path d="M4.5 5.5 19.5 9.5 9.5 20.5 4.5 5.5z" stroke="#E5C37A" strokeWidth="1.5" />
        <path d="M7.2 12.8 14.5 14.8 12 7.5" stroke="#E5C37A" strokeWidth="1.2" />
      </svg>
    )
  },
  {
    id: 'typescript',
    label: 'TypeScript',
    color: '#60A5FA',
    pos: { left: '12%', top: '74%' },
    size: 'w-11 h-11 sm:w-12 sm:h-12',
    driftX: [0, 12, -12, 8, 0],
    driftY: [0, -10, 12, -14, 0],
    rotate: [-3, 4, -5, 2, -3],
    duration: 6.9,
    delay: 0.3,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <rect x="2.5" y="2.5" width="19" height="19" rx="4" fill="#3178C6" />
        <path
          d="M7 11.4h4.8v1.3H10v5.7H8.6v-5.7H7v-1.3zm9.9 1.1c-.4-.3-.9-.4-1.4-.4-.7 0-1.1.3-1.1.7 0 .5.4.7 1.3 1 1.4.5 2.1 1.1 2.1 2.3 0 1.4-1.1 2.3-2.8 2.3-1 0-1.9-.3-2.5-.8l.7-1.2c.5.4 1.1.7 1.8.7.8 0 1.3-.3 1.3-.8s-.3-.7-1.3-1.1c-1.4-.5-2-1.1-2-2.2 0-1.3 1-2.2 2.6-2.2.9 0 1.7.2 2.2.6l-.9 1.1z"
          fill="#FFFFFF"
        />
      </svg>
    )
  },
  {
    id: 'git',
    label: 'Git',
    color: '#F05032',
    pos: { left: '42%', top: '70%' },
    size: 'w-10 h-10 sm:w-12 sm:h-12',
    driftX: [0, 14, -10, 12, 0],
    driftY: [0, -14, 10, -8, 0],
    rotate: [5, -6, 4, -3, 5],
    duration: 7.6,
    delay: 0.55,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <path
          d="m20.6 11.1-7.7-7.7a1.3 1.3 0 0 0-1.8 0L9.5 5l2.1 2.1a1.5 1.5 0 0 1 1.9 1.9l2 2a1.5 1.5 0 1 1-.9.9l-1.9-1.9v5a1.5 1.5 0 1 1-1.3 0V9.7a1.5 1.5 0 0 1-.8-2L8.5 5.6 3.4 10.7a1.3 1.3 0 0 0 0 1.8l7.7 7.7a1.3 1.3 0 0 0 1.8 0l7.7-7.7a1.3 1.3 0 0 0 0-1.4z"
          fill="#F05032"
        />
      </svg>
    )
  },
  {
    id: 'gsap',
    label: 'GSAP',
    color: '#88CE02',
    pos: { left: '70%', top: '72%' },
    size: 'w-11 h-11 sm:w-12 sm:h-12',
    driftX: [0, -12, 14, -6, 0],
    driftY: [0, 10, -15, 6, 0],
    rotate: [-4, 6, -5, 3, -4],
    duration: 6.5,
    delay: 0.48,
    icon: (
      <svg viewBox="0 0 24 24" className="w-6 h-6" fill="none">
        <circle cx="12" cy="12" r="9" stroke="#88CE02" strokeWidth="1.6" fill="rgba(136,206,2,0.12)" />
        <path
          d="M14.8 9.4A3.8 3.8 0 0 0 8.5 12a3.8 3.8 0 0 0 6.5 2.7V12h-2.6"
          stroke="#88CE02"
          strokeWidth="1.7"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
    )
  }
];

export const HeroFloatingTechIcons = ({ isLoaded = true }) => {
  const containerRef = useRef(null);
  const [inView, setInView] = useState(true);

  useEffect(() => {
    const el = containerRef.current;
    if (!el) return;
    const observer = new IntersectionObserver(
      (entries) => {
        setInView(entries.some((entry) => entry.isIntersecting));
      },
      { rootMargin: '120px 0px' }
    );
    observer.observe(el);
    return () => observer.disconnect();
  }, []);

  const shouldFloat = isLoaded && inView;

  return (
    <div
      ref={containerRef}
      aria-label="Floating technology stack icons"
      className="hero-floating-tech relative mt-6 h-[155px] sm:h-[185px] w-full max-w-sm md:max-w-none md:mt-0 md:absolute md:right-[5vw] md:top-[44vh] md:bottom-[15vh] md:h-auto md:w-[34vw] z-20 pointer-events-auto select-none"
    >
      {FLOATING_TECH_ITEMS.map((item) => (
        <motion.div
          key={item.id}
          style={{ left: item.pos.left, top: item.pos.top }}
          initial={{ opacity: 0, scale: 0.6 }}
          animate={
            shouldFloat
              ? {
                  opacity: 1,
                  scale: 1,
                  x: item.driftX,
                  y: item.driftY,
                  rotate: item.rotate
                }
              : isLoaded
              ? { opacity: 1, scale: 1, x: 0, y: 0, rotate: 0 }
              : { opacity: 0, scale: 0.6 }
          }
          transition={{
            opacity: { duration: 0.7, delay: 0.35 + item.delay },
            scale: { duration: 0.7, delay: 0.35 + item.delay, ease: 'backOut' },
            x: { duration: item.duration, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
            y: { duration: item.duration * 1.08, repeat: Infinity, ease: 'easeInOut', delay: item.delay },
            rotate: { duration: item.duration * 1.2, repeat: Infinity, ease: 'easeInOut', delay: item.delay }
          }}
          whileHover={{ scale: 1.2, y: -4, zIndex: 30 }}
          className="group absolute -translate-x-1/2 -translate-y-1/2"
        >
          <div
            className={`${item.size} rounded-2xl border border-white/12 bg-[rgba(16,19,26,0.72)] backdrop-blur-md flex items-center justify-center shadow-[0_12px_30px_rgba(0,0,0,0.45)] transition-all duration-300 group-hover:border-[#C8A45C]/65`}
            style={{
              boxShadow: `0 10px 28px rgba(0, 0, 0, 0.45), inset 0 0 14px ${item.color}14`
            }}
          >
            {item.icon}
          </div>

          <span className="pointer-events-none absolute left-1/2 -bottom-6 -translate-x-1/2 whitespace-nowrap rounded-md border border-white/10 bg-[#0B0C0F]/90 px-2 py-0.5 font-mono text-[10px] text-[#F2F4F8] opacity-0 transition-opacity duration-200 group-hover:opacity-100">
            {item.label}
          </span>
        </motion.div>
      ))}
    </div>
  );
};

export default HeroFloatingTechIcons;
