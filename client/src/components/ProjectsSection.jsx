import { useCallback, useEffect, useRef, useState } from 'react';
import { motion } from 'framer-motion';
import { ArrowLeft, ArrowRight, ExternalLink, Github, Sparkles } from 'lucide-react';
import AnimatedHeading from './ui/AnimatedHeading';
import ClothGalleryCanvas from './ui/ClothGalleryCanvas';

import hiremindImg from '../assets/hiremind-ai.png';
import taskTitanImg from '../assets/task-titan.png';
import hungryBitesImg from '../assets/hungry_bites.png';
import aiAttendImg from '../assets/ai-attend.png';
import codeStudioImg from '../assets/code_studio.png';
import qrMakerImg from '../assets/qr-maker.png';
import sLabImg from '../assets/s-lab.png';

export const PROJECTS_DATA = [
  {
    id: 'hiremind',
    number: '01',
    title: 'HireMind-AI',
    description:
      'An AI-driven platform that evaluates candidate skills, recommends learning resources, and provides personalized interview preparation.',
    tags: ['AI interview', 'ATS Checker', 'Job Portal', 'Aptitude Training'],
    image: hiremindImg,
    github: 'https://github.com/singh-yuvraj1/hiremind-ai-new',
    live: 'https://hiremind-aiy.vercel.app'
  },
  {
    id: 'tasktitan',
    number: '02',
    title: 'TaskTitan-AI',
    description:
      'An AI-powered productivity platform featuring an intelligent assistant (Kai AI) for natural-language task management, personalized planning, task prioritization, deadline-rescue mode, and AI-driven productivity coaching.',
    tags: ['Flask', 'Supabase', 'Security', 'Kai AI'],
    image: taskTitanImg,
    github: 'https://github.com/singh-yuvraj1/TaskTitan_AI',
    live: 'https://task-titan-ai.vercel.app'
  },
  {
    id: 'hungrybites',
    number: '03',
    title: 'Hungry Bites',
    description:
      'Transform any valid, reachable URL into a customizable QR code in seconds. Generate, personalize, and download with ease.',
    tags: ['React', 'Geofencing', 'Live Tracking'],
    image: hungryBitesImg,
    github: 'https://github.com/',
    live: 'https://safewalk-y87y.onrender.com/'
  },
  {
    id: 'aiattend',
    number: '04',
    title: 'Ai attendance System',
    description:
      'Turn data into polished PDF reports in seconds. A powerful tool for generating professional reports from structured data.',
    tags: ['React', 'Node.js', 'PDF', 'Analytics'],
    image: aiAttendImg,
    github: 'https://github.com/projectsnavadeep/rin',
    live: 'https://reportgenerator.in'
  },
  {
    id: 'codestudio',
    number: '05',
    title: 'Code Studio',
    description:
      'Capture moments, lock them in time, share the key. An emotional platform for preserving memories digitally.',
    tags: ['Firebase', 'React', 'UX', 'Cloud'],
    image: codeStudioImg,
    github: 'https://github.com/singh-yuvraj1/code-studio',
    live: 'https://digital-time-capsule-ztsp.onrender.com'
  },
  {
    id: 'qrmaker',
    number: '06',
    title: 'Qr Maker',
    description:
      'Capture moments, lock them in time, share the key. An emotional platform for preserving memories digitally.',
    tags: ['QR Code', 'React', 'UX'],
    image: qrMakerImg,
    github: 'https://github.com/singh-yuvraj1/qr_maker',
    live: 'https://rq-1.vercel.app/'
  },
  {
    id: 'sudukulab',
    number: '07',
    title: 'Suduko Lab',
    description:
      'Capture moments, lock them in time, share the key. An emotional platform for preserving memories digitally.',
    tags: ['Firebase', 'React', 'UX', 'Algorithms'],
    image: sLabImg,
    github: 'https://github.com/singh-yuvraj1/sudoku_solver',
    live: 'https://sudoku-lab.vercel.app/'
  }
];

const TOTAL_PROJECTS = PROJECTS_DATA.length;
const ANGLE_STEP = 360 / TOTAL_PROJECTS;
const AUTO_ROTATE_DEG_PER_SEC = -11; // Smooth forward orbital spin (~4.7s per project)

const normalizeIndex = (index) => ((index % TOTAL_PROJECTS) + TOTAL_PROJECTS) % TOTAL_PROJECTS;

export const ProjectsSection = ({ sectionRef }) => {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null);
  const [stageWidth, setStageWidth] = useState(1240);

  const stageRef = useRef(null);
  const activeIndexRef = useRef(0);
  const currentAngleRef = useRef(0);
  const targetAngleRef = useRef(null);
  const velocityRef = useRef(0);
  const rafRef = useRef(null);
  const lastFrameTimeRef = useRef(null);
  const isHoveredRef = useRef(false);
  const isInViewRef = useRef(true);

  // Pointer drag tracking
  const isDraggingRef = useRef(false);
  const lastPointerXRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelAccumRef = useRef(0);

  // Only trigger React state update when the active project changes (avoids 60Hz re-renders)
  const syncActiveIndexFromAngle = useCallback((deg) => {
    const nextIdx = normalizeIndex(Math.round(-deg / ANGLE_STEP));
    if (nextIdx !== activeIndexRef.current) {
      activeIndexRef.current = nextIdx;
      setActiveIndex(nextIdx);
    }
  }, []);

  const activeProject = PROJECTS_DATA[activeIndex];

  // Responsive container measurement for exact ring proportions
  useEffect(() => {
    const node = stageRef.current;
    if (!node) return;

    const updateWidth = () => {
      if (node) setStageWidth(node.clientWidth);
    };
    updateWidth();

    const observer = new ResizeObserver(updateWidth);
    observer.observe(node);
    return () => observer.disconnect();
  }, []);

  // Animation loop for continuous auto-rotation (paused off-screen or on hover)
  const startAnimationLoop = useCallback(() => {
    if (rafRef.current || !isInViewRef.current) return;
    lastFrameTimeRef.current = performance.now();

    const tick = (now) => {
      if (!isInViewRef.current) {
        rafRef.current = null;
        lastFrameTimeRef.current = null;
        return;
      }

      const dt = Math.min(0.05, Math.max(0.001, (now - (lastFrameTimeRef.current ?? now)) / 1000));
      lastFrameTimeRef.current = now;

      let keepRunning = false;

      if (isDraggingRef.current) {
        keepRunning = true;
      } else if (targetAngleRef.current !== null) {
        const diff = targetAngleRef.current - currentAngleRef.current;
        if (Math.abs(diff) < 0.08) {
          currentAngleRef.current = targetAngleRef.current;
          targetAngleRef.current = null;
          syncActiveIndexFromAngle(currentAngleRef.current);
          keepRunning = !isHoveredRef.current;
        } else {
          currentAngleRef.current += diff * Math.min(1, dt * 8.5);
          syncActiveIndexFromAngle(currentAngleRef.current);
          keepRunning = true;
        }
      } else if (Math.abs(velocityRef.current) > 0.08) {
        currentAngleRef.current += velocityRef.current;
        velocityRef.current *= Math.pow(0.04, dt);
        syncActiveIndexFromAngle(currentAngleRef.current);
        keepRunning = true;

        if (Math.abs(velocityRef.current) <= 0.16) {
          velocityRef.current = 0;
          if (isHoveredRef.current) {
            targetAngleRef.current = Math.round(currentAngleRef.current / ANGLE_STEP) * ANGLE_STEP;
          }
        }
      } else if (!isHoveredRef.current) {
        currentAngleRef.current += AUTO_ROTATE_DEG_PER_SEC * dt;
        syncActiveIndexFromAngle(currentAngleRef.current);
        keepRunning = true;
      }

      if (keepRunning && isInViewRef.current) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastFrameTimeRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, [syncActiveIndexFromAngle]);

  useEffect(() => {
    const node = stageRef.current;
    if (!node) {
      startAnimationLoop();
      return () => {
        if (rafRef.current) cancelAnimationFrame(rafRef.current);
        rafRef.current = null;
      };
    }

    const observer = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isInViewRef.current = visible;
        if (visible) {
          startAnimationLoop();
        } else if (rafRef.current) {
          cancelAnimationFrame(rafRef.current);
          rafRef.current = null;
          lastFrameTimeRef.current = null;
        }
      },
      { rootMargin: '180px 0px' }
    );
    observer.observe(node);

    return () => {
      observer.disconnect();
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    };
  }, [startAnimationLoop]);

  // Smoothly spin the ring along the shortest path to a project index
  const rotateToProject = useCallback(
    (targetIdx) => {
      const normalizedTarget = normalizeIndex(targetIdx);
      const baseAngle = targetAngleRef.current ?? currentAngleRef.current;
      const currentMod = ((baseAngle % 360) + 360) % 360;
      const desiredMod = ((-normalizedTarget * ANGLE_STEP) % 360 + 360) % 360;
      const shortestDelta = ((desiredMod - currentMod + 540) % 360) - 180;

      velocityRef.current = 0;
      targetAngleRef.current = baseAngle + shortestDelta;
      startAnimationLoop();
    },
    [startAnimationLoop]
  );

  const stepRing = useCallback(
    (direction) => {
      const baseAngle = targetAngleRef.current ?? currentAngleRef.current;
      const snappedBase = Math.round(baseAngle / ANGLE_STEP) * ANGLE_STEP;
      velocityRef.current = 0;
      targetAngleRef.current = snappedBase - direction * ANGLE_STEP;
      startAnimationLoop();
    },
    [startAnimationLoop]
  );

  // Voice navigator integration
  useEffect(() => {
    const handleVoiceProject = (event) => {
      const { projectId, action } = event.detail || {};
      if (!projectId) return;

      const projectIndex = PROJECTS_DATA.findIndex((project) => project.id === projectId);
      if (projectIndex < 0) return;

      const project = PROJECTS_DATA[projectIndex];
      rotateToProject(projectIndex);
      sectionRef?.current?.scrollIntoView({ behavior: 'smooth', block: 'center' });
      setHighlightedId(projectId);
      window.setTimeout(() => setHighlightedId(null), 4000);

      if (action === 'live' && project.live) {
        window.open(project.live, '_blank', 'noopener,noreferrer');
      } else if (action === 'github' && project.github) {
        window.open(project.github, '_blank', 'noopener,noreferrer');
      }
    };

    window.addEventListener('voice-open-project', handleVoiceProject);
    return () => window.removeEventListener('voice-open-project', handleVoiceProject);
  }, [rotateToProject, sectionRef]);

  // Global pointer move/up listeners while dragging the ring
  useEffect(() => {
    const handlePointerMove = (event) => {
      if (!isDraggingRef.current) return;
      const dx = event.clientX - lastPointerXRef.current;
      lastPointerXRef.current = event.clientX;
      dragDistanceRef.current += Math.abs(dx);

      const sensitivity = stageWidth < 640 ? 0.52 : 0.34;
      const deltaDeg = dx * sensitivity;

      currentAngleRef.current += deltaDeg;
      velocityRef.current = velocityRef.current * 0.35 + deltaDeg * 0.65;
      targetAngleRef.current = null;
      syncActiveIndexFromAngle(currentAngleRef.current);
    };

    const handlePointerUp = () => {
      if (!isDraggingRef.current) return;
      isDraggingRef.current = false;
      setIsDragging(false);

      if (Math.abs(velocityRef.current) < 0.16 && dragDistanceRef.current >= 6 && isHoveredRef.current) {
        targetAngleRef.current = Math.round(currentAngleRef.current / ANGLE_STEP) * ANGLE_STEP;
      }
      startAnimationLoop();
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [stageWidth, startAnimationLoop, syncActiveIndexFromAngle]);

  const handleStagePointerDown = useCallback(
    (event) => {
      if (event.button !== 0 && event.pointerType === 'mouse') return;
      isDraggingRef.current = true;
      setIsDragging(true);
      lastPointerXRef.current = event.clientX;
      dragDistanceRef.current = 0;
      velocityRef.current = 0;
      targetAngleRef.current = null;
      startAnimationLoop();
    },
    [startAnimationLoop]
  );

  const handleHoverChange = useCallback(
    (hovered) => {
      isHoveredRef.current = hovered;
      if (!hovered) {
        startAnimationLoop();
      }
    },
    [startAnimationLoop]
  );

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowLeft') {
      event.preventDefault();
      stepRing(-1);
    } else if (event.key === 'ArrowRight') {
      event.preventDefault();
      stepRing(1);
    }
  };

  // Horizontal trackpad / shift+wheel swipe spins the ring without hijacking normal page scroll
  const handleWheel = useCallback(
    (event) => {
      const isHorizontalGesture =
        Math.abs(event.deltaX) > Math.abs(event.deltaY) || event.shiftKey;
      if (!isHorizontalGesture) return;

      event.preventDefault();
      if (wheelLockedRef.current) return;

      const delta = Math.abs(event.deltaX) > Math.abs(event.deltaY) ? event.deltaX : event.deltaY;
      wheelAccumRef.current += delta;
      if (Math.abs(wheelAccumRef.current) < 35) return;

      const direction = wheelAccumRef.current > 0 ? 1 : -1;
      wheelAccumRef.current = 0;
      wheelLockedRef.current = true;
      stepRing(direction);
      window.setTimeout(() => {
        wheelLockedRef.current = false;
      }, 420);
    },
    [stepRing]
  );

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative w-full min-h-screen py-16 sm:py-24 px-2 sm:px-6 z-20 bg-[#0B0C0F] overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-[1680px] mx-auto">
        <div className="mb-3 sm:mb-4 px-2 sm:px-4">
          <AnimatedHeading
            eyebrow="Selected Work"
            title="A few builds I'm *proud of.*"
            subtitle="Products, landing pages, and tools—designed for clarity and engineered for performance."
            className="max-w-xl"
          />
        </div>

        {/* ========================================================
            3D HANGING CLOTH GALLERY CAROUSEL STAGE
            ======================================================== */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.12 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative mt-1 sm:mt-2"
        >
          <div
            ref={stageRef}
            onDragStart={(e) => e.preventDefault()}
            onKeyDown={handleKeyDown}
            role="region"
            aria-roledescription="3D cloth gallery carousel"
            aria-label="Interactive 3D cloth gallery of projects. Drag left or right to spin, or click any hanging banner to bring it forward."
            tabIndex={0}
            className={`relative w-full h-[360px] sm:h-[460px] lg:h-[530px] select-none outline-none touch-pan-y ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Dark Studio Radial Spotlight Behind Cloth Ring */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_72%_54%_at_50%_46%,rgba(200,164,92,0.16),rgba(14,18,26,0.25)_48%,transparent_76%)]" />

            {/* Soft Floor Shadow Below Front Cloth */}
            <div
              aria-hidden="true"
              className="pointer-events-none absolute left-1/2 bottom-4 -translate-x-1/2 w-[260px] sm:w-[420px] h-7 rounded-full blur-xl opacity-45"
              style={{
                background: 'radial-gradient(ellipse at center, rgba(200,164,92,0.45), transparent 72%)'
              }}
            />

            {/* Three.js Verlet Cloth Carousel */}
            <ClothGalleryCanvas
              projects={PROJECTS_DATA}
              rotationDegRef={currentAngleRef}
              velocityRef={velocityRef}
              highlightedId={highlightedId}
              onSelectProject={rotateToProject}
              onStepByWheel={handleWheel}
              onPointerDownStage={handleStagePointerDown}
              onHoverChange={handleHoverChange}
            />

            {/* Prev / Next Navigation Buttons */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepRing(-1);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Previous project"
              className="absolute left-1 sm:left-3 top-1/2 z-[30] -translate-y-1/2 rounded-full border border-white/15 bg-[#0B0C0F]/80 p-2.5 sm:p-3.5 text-white shadow-xl backdrop-blur-md transition hover:border-[#C8A45C]/60 hover:text-[#E5C37A]"
            >
              <ArrowLeft size={18} />
            </button>
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepRing(1);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Next project"
              className="absolute right-1 sm:right-3 top-1/2 z-[30] -translate-y-1/2 rounded-full border border-white/15 bg-[#0B0C0F]/80 p-2.5 sm:p-3.5 text-white shadow-xl backdrop-blur-md transition hover:border-[#C8A45C]/60 hover:text-[#E5C37A]"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </motion.div>

        {/* ========================================================
            ACTIVE PROJECT DETAILS BELOW THE CLOTH CAROUSEL
            ======================================================== */}
        <article
          className="mx-auto mt-2 sm:mt-3 max-w-3xl text-center px-2"
          aria-live="polite"
          aria-atomic="true"
        >
          <h3 className="text-2xl sm:text-4xl font-bold tracking-tight text-[#F2F4F8]">
            {activeProject.title}
          </h3>
          <p className="mt-1.5 inline-flex items-center justify-center gap-1.5 font-mono text-xs uppercase tracking-[0.2em] text-[#C8A45C]">
            <Sparkles size={12} />
            Featured Build · {activeProject.number} / 0{TOTAL_PROJECTS}
          </p>

          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#A7AFBA]">
            {activeProject.description}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {activeProject.tags.filter(Boolean).map((tag) => (
              <span
                key={tag}
                className="rounded-full border border-white/10 bg-white/[0.04] px-3 py-1 font-mono text-xs text-[#F2F4F8]/85"
              >
                {tag}
              </span>
            ))}
          </div>
          <div className="mt-6 flex items-center justify-center gap-6">
            {activeProject.github && (
              <a
                href={activeProject.github}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-sm text-[#A7AFBA] transition-colors hover:text-[#C8A45C]"
              >
                <Github size={16} />
                GitHub
              </a>
            )}
            {activeProject.live && (
              <a
                href={activeProject.live}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 font-mono text-sm font-medium text-[#F2F4F8] transition-colors hover:text-[#C8A45C]"
              >
                <ExternalLink size={16} />
                <span className="underline underline-offset-4 decoration-[#C8A45C]/50">
                  Live Demo
                </span>
              </a>
            )}
          </div>
        </article>

        {/* Bottom Project Selector Tabs */}
        <div className="mt-7 flex flex-wrap items-center justify-center gap-2" aria-label="Choose a project">
          {PROJECTS_DATA.map((project, index) => (
            <button
              key={project.id}
              type="button"
              onClick={() => rotateToProject(index)}
              aria-label={`Go to project ${project.number}: ${project.title}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[11px] transition-all duration-300 border ${
                index === activeIndex
                  ? 'border-[#C8A45C] bg-[#C8A45C] text-[#0B0C0F] font-bold shadow-[0_0_20px_rgba(200,164,92,0.3)]'
                  : 'border-white/10 bg-white/[0.03] text-[#A7AFBA] hover:border-[#C8A45C]/45 hover:text-[#F2F4F8]'
              }`}
            >
              <span>{project.number}</span>
              <span className="hidden sm:inline">{project.title}</span>
            </button>
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
