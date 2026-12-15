import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ArrowRight, ExternalLink, Github, MoveHorizontal, Sparkles } from 'lucide-react';
import AnimatedHeading from './ui/AnimatedHeading';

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
    live: 'https://hiremind-ai.vercel.app'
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
    github: 'https://github.com/deepznavzz/safewalk',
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
    github: 'https://github.com/projectsnavadeep/reportgenerator.in',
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
    github: 'https://github.com/deepznavzz/timecapsule',
    live: 'https://digital-time-capsule-ztsp.onrender.com'
  },
  {
    id: 'qrmaker',
    number: '06',
    title: 'Qr Maker',
    description:
      'Capture moments, lock them in time, share the key. An emotional platform for preserving memories digitally.',
    tags: ['Firebase', 'React', 'UX'],
    image: qrMakerImg,
    github: 'https://github.com/deepznavzz/timecapsule',
    live: 'https://digital-time-capsule-ztsp.onrender.com'
  },
  {
    id: 'sudukulab',
    number: '07',
    title: 'Suduko Lab',
    description:
      'Capture moments, lock them in time, share the key. An emotional platform for preserving memories digitally.',
    tags: ['Firebase', 'React', 'UX', 'Algorithms'],
    image: sLabImg,
    github: 'https://github.com/deepznavzz/timecapsule',
    live: 'https://digital-time-capsule-ztsp.onrender.com'
  }
];

const TOTAL_PROJECTS = PROJECTS_DATA.length;
const ANGLE_STEP = 360 / TOTAL_PROJECTS;
const AUTO_ROTATE_DEG_PER_SEC = -11; // Smooth forward orbital spin (~4.7s per project)

const normalizeIndex = (index) => ((index % TOTAL_PROJECTS) + TOTAL_PROJECTS) % TOTAL_PROJECTS;

const computeStageMetrics = (containerWidth) => {
  if (containerWidth < 520) {
    return {
      rx: Math.max(122, Math.min(168, containerWidth * 0.36)),
      ry: 84,
      cardWidth: 168,
      cardHeight: 105,
      stageHeight: 350
    };
  }
  if (containerWidth < 920) {
    return {
      rx: Math.min(350, containerWidth * 0.38),
      ry: 118,
      cardWidth: 245,
      cardHeight: 152,
      stageHeight: 430
    };
  }
  return {
    rx: Math.min(510, containerWidth * 0.38),
    ry: 142,
    cardWidth: 320,
    cardHeight: 198,
    stageHeight: 490
  };
};

export const ProjectsSection = ({ sectionRef }) => {
  const [rotationDeg, setRotationDeg] = useState(0);
  const [isDragging, setIsDragging] = useState(false);
  const [highlightedId, setHighlightedId] = useState(null);
  const [stageWidth, setStageWidth] = useState(1240);

  const stageRef = useRef(null);
  const currentAngleRef = useRef(0);
  const targetAngleRef = useRef(null);
  const velocityRef = useRef(0);
  const rafRef = useRef(null);
  const lastFrameTimeRef = useRef(null);
  const isHoveredRef = useRef(false);

  // Pointer drag tracking
  const isDraggingRef = useRef(false);
  const lastPointerXRef = useRef(0);
  const dragDistanceRef = useRef(0);
  const wheelLockedRef = useRef(false);
  const wheelAccumRef = useRef(0);

  // Active project nearest to the front (0 deg)
  const activeIndex = normalizeIndex(Math.round(-rotationDeg / ANGLE_STEP));
  const activeProject = PROJECTS_DATA[activeIndex];
  const metrics = computeStageMetrics(stageWidth);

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

  // Animation loop for continuous auto-rotation (paused on hover), drag inertia, and target settling
  const startAnimationLoop = useCallback(() => {
    if (rafRef.current) return;
    lastFrameTimeRef.current = performance.now();

    const tick = (now) => {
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
          setRotationDeg(currentAngleRef.current);
          keepRunning = !isHoveredRef.current;
        } else {
          currentAngleRef.current += diff * Math.min(1, dt * 8.5);
          setRotationDeg(currentAngleRef.current);
          keepRunning = true;
        }
      } else if (Math.abs(velocityRef.current) > 0.08) {
        currentAngleRef.current += velocityRef.current;
        velocityRef.current *= Math.pow(0.04, dt);
        setRotationDeg(currentAngleRef.current);
        keepRunning = true;

        if (Math.abs(velocityRef.current) <= 0.16) {
          velocityRef.current = 0;
          if (isHoveredRef.current) {
            targetAngleRef.current = Math.round(currentAngleRef.current / ANGLE_STEP) * ANGLE_STEP;
          }
        }
      } else if (!isHoveredRef.current) {
        currentAngleRef.current += AUTO_ROTATE_DEG_PER_SEC * dt;
        setRotationDeg(currentAngleRef.current);
        keepRunning = true;
      }

      if (keepRunning) {
        rafRef.current = requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
        lastFrameTimeRef.current = null;
      }
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    startAnimationLoop();
    return () => {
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
      setRotationDeg(currentAngleRef.current);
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
  }, [stageWidth, startAnimationLoop]);

  const handleStagePointerDown = (event) => {
    if (event.button !== 0 && event.pointerType === 'mouse') return;
    isDraggingRef.current = true;
    setIsDragging(true);
    lastPointerXRef.current = event.clientX;
    dragDistanceRef.current = 0;
    velocityRef.current = 0;
    targetAngleRef.current = null;
    startAnimationLoop();
  };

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
  const handleWheel = (event) => {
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
  };

  return (
    <section
      ref={sectionRef}
      id="work"
      className="relative w-full min-h-screen py-20 sm:py-24 px-[2vw] sm:px-[3.5vw] lg:px-[4vw] z-20 bg-[#0B0C0F] overflow-hidden"
    >
      <div className="relative z-10 w-full max-w-[1560px] mx-auto">
        <div className="mb-4 sm:mb-6 px-1 sm:px-2">
          <AnimatedHeading
            eyebrow="Selected Work"
            title="A few builds I'm *proud of.*"
            subtitle="Products, landing pages, and tools—designed for clarity and engineered for performance."
            className="max-w-xl"
          />
        </div>

        {/* ========================================================
            3D TILTED RING CAROUSEL STAGE
            ======================================================== */}
        <div className="relative mt-2 sm:mt-4">
          <div
            ref={stageRef}
            onPointerDown={handleStagePointerDown}
            onPointerEnter={(e) => {
              if (e.pointerType !== 'touch') isHoveredRef.current = true;
            }}
            onPointerLeave={(e) => {
              if (e.pointerType !== 'touch') {
                isHoveredRef.current = false;
                startAnimationLoop();
              }
            }}
            onDragStart={(e) => e.preventDefault()}
            onKeyDown={handleKeyDown}
            onWheel={handleWheel}
            role="region"
            aria-roledescription="3D ring carousel"
            aria-label="Interactive 3D project ring. Drag left or right to spin, or click a project to inspect it."
            tabIndex={0}
            style={{ height: `${metrics.stageHeight}px`, perspective: '1400px' }}
            className={`relative w-full select-none outline-none touch-pan-y ${
              isDragging ? 'cursor-grabbing' : 'cursor-grab'
            }`}
          >
            {/* Dark Studio Radial Spotlight */}
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_62%_48%_at_50%_52%,rgba(200,164,92,0.14),rgba(14,18,26,0.25)_48%,transparent_76%)]" />

            {/* Subtle Orbital Guide Ring on the Floor */}
            <div
              className="pointer-events-none absolute left-1/2 top-[48%] -translate-x-1/2 -translate-y-1/2 rounded-full border border-[#C8A45C]/12"
              style={{
                width: `${metrics.rx * 2}px`,
                height: `${metrics.ry * 2}px`,
                boxShadow: 'inset 0 0 60px rgba(200,164,92,0.05)'
              }}
            />

            {/* Soft Floor Glow Reflections Below Front/Side Ring Cards */}
            {PROJECTS_DATA.map((project, index) => {
              const deg = index * ANGLE_STEP + rotationDeg;
              const rad = (deg * Math.PI) / 180;
              const cos = Math.cos(rad);
              if (cos < -0.25) return null;

              const sin = Math.sin(rad);
              const x = metrics.rx * sin;
              const depth = (cos + 1) / 2;
              const shadowWidth = metrics.cardWidth * (0.55 + depth * 0.35);

              return (
                <div
                  key={`glow-${project.id}`}
                  aria-hidden="true"
                  className="pointer-events-none absolute left-1/2 rounded-full blur-xl"
                  style={{
                    bottom: '6px',
                    width: `${shadowWidth}px`,
                    height: '26px',
                    transform: `translateX(calc(-50% + ${x}px))`,
                    opacity: Math.max(0.06, depth * 0.34),
                    background:
                      index === activeIndex
                        ? 'radial-gradient(ellipse at center, rgba(200,164,92,0.55), transparent 72%)'
                        : 'radial-gradient(ellipse at center, rgba(167,175,186,0.35), transparent 72%)'
                  }}
                />
              );
            })}

            {/* Centerpiece Watermark Inside the 3D Ring (Back Cards Pass Behind, Front Cards Pass In Front) */}
            <div
              className="pointer-events-none absolute left-1/2 top-[42%] -translate-x-1/2 -translate-y-1/2 text-center px-4"
              style={{ zIndex: 48 }}
            >
              <p className="font-bold tracking-tight text-2xl sm:text-4xl lg:text-5xl text-[#F2F4F8]/90 drop-shadow-[0_6px_28px_rgba(0,0,0,0.9)] whitespace-nowrap">
                Project Showcase
              </p>
              <span className="mt-1.5 inline-flex items-center gap-1.5 font-mono text-[10px] sm:text-xs tracking-[0.16em] uppercase text-[#C8A45C]/85">
                <MoveHorizontal size={12} />
                Drag to spin · Hover to pause
              </span>
            </div>

            {/* 3D Ring Cards */}
            {PROJECTS_DATA.map((project, index) => {
              const deg = index * ANGLE_STEP + rotationDeg;
              const rad = (deg * Math.PI) / 180;
              const sin = Math.sin(rad);
              const cos = Math.cos(rad);
              const depth = (cos + 1) / 2; // 0 = back, 1 = front

              const x = metrics.rx * sin;
              const y = metrics.ry * cos;
              const scale = 0.62 + 0.44 * depth;
              const opacity = 0.38 + 0.62 * Math.pow(depth, 0.85);
              const brightness = 0.62 + 0.38 * depth;
              const isFront = index === activeIndex;
              const isFrontFacing = cos >= 0;
              const zIndex = Math.round(depth * 95) + 2; // 2..97 (splits cleanly around center text at 48)

              return (
                <button
                  key={project.id}
                  id={`project-${project.id}`}
                  type="button"
                  aria-label={`Select ${project.title}`}
                  aria-pressed={isFront}
                  onClick={() => {
                    if (dragDistanceRef.current > 6) return;
                    rotateToProject(index);
                  }}
                  style={{
                    width: `${metrics.cardWidth}px`,
                    height: `${metrics.cardHeight}px`,
                    zIndex,
                    transform: `translate(-50%, -50%) translate3d(${x.toFixed(2)}px, ${y.toFixed(
                      2
                    )}px, 0px) scale(${scale.toFixed(3)}) rotateY(${deg.toFixed(2)}deg)`
                  }}
                  className="group absolute left-1/2 top-[48%] rounded-[18px] sm:rounded-[22px] text-left focus:outline-none"
                >
                  {isFrontFacing ? (
                    /* FRONT FACE OF 3D GLASS CARD */
                    <div
                      style={{
                        opacity,
                        filter: `brightness(${brightness.toFixed(3)})`
                      }}
                      className={`absolute inset-0 overflow-hidden rounded-[18px] sm:rounded-[22px] border bg-[#101318] shadow-[0_24px_60px_rgba(0,0,0,0.75)] transition-[border-color,box-shadow] duration-300 ${
                        isFront
                          ? 'border-[#C8A45C]/75 shadow-[0_28px_75px_rgba(0,0,0,0.85),0_0_36px_rgba(200,164,92,0.22)]'
                          : 'border-white/15 group-hover:border-[#C8A45C]/45'
                      } ${highlightedId === project.id ? 'ring-2 ring-[#C8A45C]' : ''}`}
                    >
                      <img
                        src={project.image}
                        alt={project.title}
                        draggable="false"
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-[#090A0C]/95 via-[#090A0C]/20 to-transparent" />
                      {/* Subtle Specular Glass Rim */}
                      <div className="pointer-events-none absolute inset-0 rounded-[18px] sm:rounded-[22px] ring-1 ring-inset ring-white/15" />

                      <div className="absolute inset-x-0 bottom-0 flex items-end justify-between gap-2 p-2.5 sm:p-4">
                        <div className="min-w-0">
                          <span className="inline-flex items-center gap-1 font-mono text-[8px] sm:text-[10px] uppercase tracking-[0.2em] text-[#E5C37A]">
                            <Sparkles size={10} />
                            {project.number}
                          </span>
                          <h3 className="truncate text-xs sm:text-base font-bold tracking-tight text-[#F2F4F8]">
                            {project.title}
                          </h3>
                        </div>
                        {isFront && (
                          <span className="hidden sm:inline-flex shrink-0 rounded-full border border-[#C8A45C]/40 bg-black/45 px-2 py-0.5 font-mono text-[10px] text-[#E5C37A] backdrop-blur-md">
                            Active
                          </span>
                        )}
                      </div>
                    </div>
                  ) : (
                    /* BACK FACE OF 3D GLASS CARD (Translucent Frosted Glass — Never Mirrored) */
                    <div
                      style={{
                        opacity,
                        filter: `brightness(${brightness.toFixed(3)})`,
                        transform: 'rotateY(180deg)'
                      }}
                      className="absolute inset-0 overflow-hidden rounded-[18px] sm:rounded-[22px] border border-[#C8A45C]/25 bg-[rgba(14,18,26,0.78)] backdrop-blur-md flex flex-col items-center justify-center p-4 shadow-[inset_0_0_24px_rgba(200,164,92,0.08)]"
                    >
                      <img
                        src={project.image}
                        alt=""
                        draggable="false"
                        className="absolute inset-0 h-full w-full object-cover opacity-15 blur-[3px] scale-105"
                      />
                      <div className="relative z-10 flex flex-col items-center text-center">
                        <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full border border-[#C8A45C]/35 bg-[#C8A45C]/12 flex items-center justify-center font-mono text-xs sm:text-sm font-bold text-[#E5C37A]">
                          {project.number}
                        </div>
                        <span className="mt-2 font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.18em] text-[#F2F4F8]/80 truncate max-w-[220px]">
                          {project.title}
                        </span>
                      </div>
                    </div>
                  )}
                </button>
              );
            })}

            {/* Prev / Next Navigation Buttons */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                stepRing(-1);
              }}
              onPointerDown={(e) => e.stopPropagation()}
              aria-label="Previous project"
              className="absolute left-0 sm:left-2 top-[48%] z-[110] -translate-y-1/2 rounded-full border border-white/15 bg-[#0B0C0F]/80 p-2.5 sm:p-3.5 text-white shadow-xl backdrop-blur-md transition hover:border-[#C8A45C]/60 hover:text-[#E5C37A]"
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
              className="absolute right-0 sm:right-2 top-[48%] z-[110] -translate-y-1/2 rounded-full border border-white/15 bg-[#0B0C0F]/80 p-2.5 sm:p-3.5 text-white shadow-xl backdrop-blur-md transition hover:border-[#C8A45C]/60 hover:text-[#E5C37A]"
            >
              <ArrowRight size={18} />
            </button>
          </div>
        </div>

        {/* ========================================================
            ACTIVE PROJECT DETAILS BELOW THE RING
            ======================================================== */}
        <article
          className="mx-auto mt-8 sm:mt-10 max-w-3xl text-center"
          aria-live="polite"
          aria-atomic="true"
        >
          <p className="font-mono text-xs uppercase tracking-[0.2em] text-[#C8A45C]">
            Featured Build · {activeProject.number} / 0{TOTAL_PROJECTS}
          </p>
          <h3 className="mt-2 text-2xl sm:text-3xl font-bold text-[#F2F4F8]">
            {activeProject.title}
          </h3>
          <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base leading-relaxed text-[#A7AFBA]">
            {activeProject.description}
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            {activeProject.tags.map((tag) => (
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

        {/* Bottom Project Selector Dots */}
        <div className="mt-8 flex items-center justify-center gap-2" aria-label="Choose a project">
          {PROJECTS_DATA.map((project, index) => (
            <button
              key={project.id}
              type="button"
              onClick={() => rotateToProject(index)}
              aria-label={`Go to project ${project.number}: ${project.title}`}
              aria-current={index === activeIndex ? 'true' : undefined}
              className={`h-2 rounded-full transition-all duration-300 ${
                index === activeIndex
                  ? 'w-8 bg-[#C8A45C]'
                  : 'w-2 bg-white/25 hover:bg-white/55'
              }`}
            />
          ))}
        </div>
      </div>
    </section>
  );
};

export default ProjectsSection;
