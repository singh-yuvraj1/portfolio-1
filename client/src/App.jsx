import { useEffect, useRef, useState } from 'react';
import { gsap } from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import Lenis from 'lenis';
import {
  Github,
  Linkedin,
  Mail,
  ExternalLink,
  ChevronDown,
  Copy,
  Check,
  FileText,
  Code2,
  Sparkles,
  Zap,
  Globe,
  Menu,
  X,
  ArrowUp,
  Layers
} from 'lucide-react';
import CertificationsSection from './components/CertificationsSection';
import TechStackSection from './components/TechStackSection';
import BadgesShowcaseSection from './components/BadgesShowcaseSection';
import ProjectsSection from './components/ProjectsSection';
import ExperienceSection from './components/ExperienceSection';
import ContactSection from './components/ContactSection';
import AnimatedHeading from './components/ui/AnimatedHeading';
import ElasticStretchText from './components/ui/ElasticStretchText';
import WovenClothQuote from './components/ui/WovenClothQuote';
import PirateShipIntro from './components/ui/PirateShipIntro';
import LiquidGlassNavbar from './components/ui/LiquidGlassNavbar';
import AnimatedCursor from './components/ui/AnimatedCursor';
import VoiceAIAgent from './components/ui/VoiceAIAgent';
import HeroFloatingTechIcons from './components/ui/HeroFloatingTechIcons';
import './App.css';

// Production-safe image asset imports
import heroBgImg from './assets/hero-bg.jpg';
import editYuvImg from './assets/edityuv.jpg';

gsap.registerPlugin(ScrollTrigger);

function App() {
  const [copied, setCopied] = useState(false);
  const [introStage, setIntroStage] = useState('loom'); // 'loom' (7.5s) -> 'quote' (5.8s) -> 'portfolio'
  const [loomExiting, setLoomExiting] = useState(false);
  const [loomResetCount, setLoomResetCount] = useState(0);
  const [isLoaded, setIsLoaded] = useState(false);
  const heroRef = useRef(null);
  const workRef = useRef(null);
  const aboutRef = useRef(null);
  const experienceRef = useRef(null);
  const techStackRef = useRef(null);
  const certificationsRef = useRef(null);
  const testimonialsRef = useRef(null);
  const contactRef = useRef(null);
  const glitterRef = useRef(null);

  const scrollToSection = (ref) => {
    if (ref === heroRef) {
      window.scrollTo({ top: 0, behavior: 'smooth' });
      return;
    }
    ref.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const copyEmail = () => {
    navigator.clipboard.writeText('yuvraj.singh.95928@gmail.com');
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  // Lenis smooth scroll (desktop fine wheel only; native hardware momentum scroll on touch/mobile)
  useEffect(() => {
    const isCoarsePointer = window.matchMedia('(pointer: coarse)').matches || window.innerWidth < 768;
    if (isCoarsePointer) {
      const onScroll = () => ScrollTrigger.update();
      window.addEventListener('scroll', onScroll, { passive: true });
      return () => window.removeEventListener('scroll', onScroll);
    }

    const lenis = new Lenis({
      duration: 0.9,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    lenis.on('scroll', ScrollTrigger.update);

    const onRaf = (time) => {
      lenis.raf(time * 1000);
    };

    gsap.ticker.add(onRaf);
    gsap.ticker.lagSmoothing(0);

    return () => {
      gsap.ticker.remove(onRaf);
      lenis.destroy();
    };
  }, []);

  const skipLoomTimerRef = useRef(null);

  // Stage 1: Temporal Loom 3D intro (at least 7 seconds before transitioning to Quote)
  useEffect(() => {
    if (introStage !== 'loom') return;
    document.body.style.overflow = 'hidden';
    setLoomExiting(false);

    const fadeTimer = setTimeout(() => {
      setLoomExiting(true);
    }, 6600);

    const nextStageTimer = setTimeout(() => {
      setIntroStage('quote');
    }, 7500);

    return () => {
      clearTimeout(fadeTimer);
      clearTimeout(nextStageTimer);
      if (skipLoomTimerRef.current) {
        clearTimeout(skipLoomTimerRef.current);
        skipLoomTimerRef.current = null;
      }
    };
  }, [introStage, loomResetCount]);

  const handleReplayLoom = () => {
    setLoomResetCount((c) => c + 1);
  };

  const handleSkipLoom = () => {
    if (skipLoomTimerRef.current) return;
    setLoomExiting(true);
    skipLoomTimerRef.current = setTimeout(() => {
      skipLoomTimerRef.current = null;
      setIntroStage('quote');
    }, 450);
  };

  // Stage 2: 3D Woven Cloth Quote Screen (at least 5 seconds before revealing Portfolio)
  useEffect(() => {
    if (introStage !== 'quote') return;
    document.body.style.overflow = 'hidden';

    const ctx = gsap.context(() => {
      const tl = gsap.timeline();

      // 1. Cloth banner fades smoothly into view
      tl.fromTo(
        '.preloader-content',
        { opacity: 0, scale: 0.96, y: 14 },
        { opacity: 1, scale: 1, y: 0, duration: 0.9, ease: 'power2.out' }
      )
      // 2. Progress bar fills steadily over ~4.8 seconds
      .fromTo(
        '.preloader-progress',
        { scaleX: 0 },
        { scaleX: 1, duration: 4.8, ease: 'power1.inOut' },
        0.15
      )
      // 3. Smooth outro dissolve after ~5 seconds
      .to('.preloader-content', {
        opacity: 0,
        y: -24,
        filter: 'blur(14px)',
        duration: 1.0,
        ease: 'power2.inOut'
      }, 5.0)
      // 4. Curtain glides upward seamlessly revealing portfolio
      .to('.preloader-screen', {
        yPercent: -100,
        duration: 1.1,
        ease: 'power4.inOut',
        onStart: () => {
          setIsLoaded(true);
          document.body.style.overflow = '';
        },
        onComplete: () => {
          setIntroStage('portfolio');
        }
      }, '-=0.25');
    });

    return () => {
      ctx.revert();
    };
  }, [introStage]);

  const handleSkipPreloader = () => {
    gsap.killTweensOf(['.preloader-content', '.preloader-screen']);
    gsap.to('.preloader-content', {
      opacity: 0,
      y: -24,
      filter: 'blur(12px)',
      duration: 0.45,
      ease: 'power2.inOut'
    });
    gsap.to('.preloader-screen', {
      yPercent: -100,
      duration: 0.75,
      ease: 'power3.inOut',
      delay: 0.08,
      onStart: () => {
        setIsLoaded(true);
        document.body.style.overflow = '';
      },
      onComplete: () => {
        setIntroStage('portfolio');
      }
    });
  };

  // Lightweight glitter particles (reduced count on mobile for smooth FPS)
  useEffect(() => {
    if (!glitterRef.current) return;

    const container = glitterRef.current;
    const isMobile = window.innerWidth < 768;
    const count = isMobile ? 6 : 18;
    const particles = [];

    for (let i = 0; i < count; i++) {
      const particle = document.createElement('div');
      particle.className = 'glitter-particle';
      particle.style.left = `${Math.random() * 100}%`;
      particle.style.top = `${Math.random() * 100}%`;
      particle.style.opacity = `${Math.random() * 0.35 + 0.15}`;
      particle.style.transform = `scale(${Math.random() * 0.5 + 0.45})`;
      container.appendChild(particle);
      particles.push(particle);

      gsap.to(particle, {
        y: `-=${Math.random() * 100 + 50}`,
        x: `+=${(Math.random() - 0.5) * 30}`,
        opacity: 0,
        duration: Math.random() * 4 + 3.5,
        repeat: -1,
        ease: 'sine.inOut',
        delay: Math.random() * 4
      });
    }

    return () => {
      gsap.killTweensOf(particles);
      particles.forEach((p) => p.remove());
    };
  }, []);

  // Hero animations (runs once preloader reveals portfolio)
  useEffect(() => {
    if (!isLoaded) return; // Wait until preloader finishes

    let cleanupParallax = null;

    const ctx = gsap.context(() => {
      // Refresh ScrollTrigger measurements cleanly after curtain reveal
      setTimeout(() => ScrollTrigger.refresh(), 120);

      // Cinematic staggered landing entrance
      const heroTl = gsap.timeline({ delay: 0.08 });

      heroTl
        .fromTo(
          '.hero-bg',
          { scale: 1.12, opacity: 0 },
          { scale: 1, opacity: 1, duration: 1.5, ease: 'power2.out' }
        )
        .fromTo(
          '.top-hud-pill',
          { y: -22, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.75, stagger: 0.1, ease: 'power3.out' },
          '-=1.15'
        )
        .fromTo(
          '.hero-eyebrow',
          { y: 18, opacity: 0, filter: 'blur(6px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.75, ease: 'power3.out' },
          '-=1.0'
        )
        .fromTo(
          '.hero-headline-inner',
          { y: 38, opacity: 0, filter: 'blur(6px)' },
          { y: 0, opacity: 1, filter: 'blur(0px)', duration: 0.95, ease: 'power3.out' },
          '-=0.75'
        )
        .fromTo(
          '.hero-description',
          { y: 24, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.85, ease: 'power2.out' },
          '-=0.65'
        )
        .fromTo(
          '.hero-cta > *',
          { y: 26, opacity: 0, scale: 0.95 },
          {
            y: 0,
            opacity: 1,
            scale: 1,
            duration: 0.75,
            stagger: 0.1,
            ease: 'back.out(1.4)'
          },
          '-=0.55'
        )
        .fromTo(
          '.hero-card',
          { x: 90, opacity: 0, rotate: 2.5 },
          { x: 0, opacity: 1, rotate: 0, duration: 1.05, ease: 'power3.out' },
          '-=0.75'
        )
        .fromTo(
          '.hero-microcopy',
          { y: 14, opacity: 0 },
          { y: 0, opacity: 1, duration: 0.65, ease: 'power2.out' },
          '-=0.45'
        )
        .fromTo(
          '.scroll-cue',
          { opacity: 0, y: 12 },
          { opacity: 1, y: 0, duration: 0.6, ease: 'power1.out' },
          '-=0.35'
        );

      // Gentle idle levitation on inner floating card (independent of ScrollTrigger exit)
      gsap.to('.hero-card-float', {
        y: -7,
        duration: 3.1,
        repeat: -1,
        yoyo: true,
        ease: 'sine.inOut'
      });

      // Interactive pointer depth parallax on desktop
      if (window.matchMedia('(pointer: fine)').matches && heroRef.current) {
        const bgX = gsap.quickTo('.hero-parallax-bg', 'x', { duration: 0.9, ease: 'power3.out' });
        const bgY = gsap.quickTo('.hero-parallax-bg', 'y', { duration: 0.9, ease: 'power3.out' });
        const cardX = gsap.quickTo('.hero-card-float', 'x', { duration: 0.7, ease: 'power3.out' });

        const handlePointerMove = (e) => {
          const nx = (e.clientX / window.innerWidth - 0.5) * 2;
          const ny = (e.clientY / window.innerHeight - 0.5) * 2;
          bgX(nx * -14);
          bgY(ny * -10);
          cardX(nx * 10);
        };

        const handlePointerLeave = () => {
          bgX(0);
          bgY(0);
          cardX(0);
        };

        const heroEl = heroRef.current;
        heroEl.addEventListener('pointermove', handlePointerMove);
        heroEl.addEventListener('pointerleave', handlePointerLeave);
        cleanupParallax = () => {
          heroEl.removeEventListener('pointermove', handlePointerMove);
          heroEl.removeEventListener('pointerleave', handlePointerLeave);
        };
      }

      // Global top scroll progress hairline
      gsap.fromTo(
        '.scroll-progress-bar',
        { scaleX: 0 },
        {
          scaleX: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: document.documentElement,
            start: 'top top',
            end: 'bottom bottom',
            scrub: 0.25
          }
        }
      );

      // Smooth continuous Hero parallax & layered depth exit on scroll
      const heroExitTl = gsap.timeline({
        scrollTrigger: {
          trigger: heroRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 0.5,
          invalidateOnRefresh: true
        }
      });

      heroExitTl
        .fromTo(
          '.hero-bg',
          { yPercent: 0, scale: 1 },
          { yPercent: 14, scale: 1.07, ease: 'none', immediateRender: false },
          0
        )
        .fromTo(
          '.hero-headline',
          { y: 0, opacity: 1 },
          { y: -62, opacity: 0.08, ease: 'none', immediateRender: false },
          0
        )
        .fromTo(
          '.hero-card',
          { y: 0, opacity: 1 },
          { y: -46, opacity: 0.1, ease: 'none', immediateRender: false },
          0
        )
        .fromTo(
          '.hero-cta',
          { y: 0, opacity: 1 },
          { y: -30, opacity: 0.12, ease: 'none', immediateRender: false },
          0
        )
        .fromTo(
          '.hero-floating-tech',
          { y: 0, opacity: 1 },
          { y: -76, opacity: 0.06, ease: 'none', immediateRender: false },
          0
        )
        .fromTo(
          '.scroll-cue',
          { y: 0, opacity: 1 },
          { y: -18, opacity: 0, ease: 'none', immediateRender: false },
          0
        );
    }, heroRef);

    return () => {
      if (cleanupParallax) cleanupParallax();
      ctx.revert();
    };
  }, [isLoaded]);

  // About section animations (post-landing scroll transitions)
  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo('.about-image',
        { x: -60, opacity: 0, scale: 0.95 },
        {
          x: 0, opacity: 1, scale: 1, duration: 1.2,
          scrollTrigger: {
            trigger: aboutRef.current,
            start: 'top 85%',
            end: 'top 35%',
            scrub: 0.8
          }
        }
      );

      gsap.fromTo('.about-body p',
        { y: 26, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.14,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: aboutRef.current,
            start: 'top 72%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      gsap.fromTo('.about-cards > *',
        { y: 22, opacity: 0, scale: 0.96 },
        {
          y: 0,
          opacity: 1,
          scale: 1,
          duration: 0.75,
          stagger: 0.12,
          ease: 'back.out(1.3)',
          scrollTrigger: {
            trigger: '.about-cards',
            start: 'top 82%',
            toggleActions: 'play none none reverse'
          }
        }
      );

      gsap.fromTo('.quote-mark-anim',
        { y: -20, opacity: 0, rotate: -6 },
        {
          y: 0, opacity: 1, rotate: 0, duration: 0.8,
          scrollTrigger: {
            trigger: aboutRef.current,
            start: 'top 60%',
            end: 'top 40%',
            scrub: 0.6
          }
        }
      );
    }, aboutRef);

    return () => ctx.revert();
  }, []);

  // Tech Stack, Badges & Contact sections handle their own entrance & interactive animations cleanly

  return (
    <>
      {/* Bespoke Luxury Animated Cursor with Spring Ring & Comet Trail */}
      <AnimatedCursor />

      {/* Stage 1: Animated 3D Pirate Ship Intro (~7.5 seconds) */}
      {introStage === 'loom' && (
        <PirateShipIntro
          durationMs={7500}
          isExiting={loomExiting}
          onReplay={handleReplayLoom}
          onSkip={handleSkipLoom}
        />
      )}

      {/* Stage 2: 3D Woven Cloth Quote Screen (~5+ seconds) */}
      {introStage === 'quote' && (
        <div
          className={`preloader-screen fixed inset-0 z-[9999] bg-[#0B080A] flex flex-col items-center justify-center px-4 sm:px-6 select-none ${
            isLoaded ? 'pointer-events-none' : ''
          }`}
        >
          {/* Warm Gallery Ambient Spotlight Behind Cloth */}
          <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[75vw] max-w-[680px] h-[340px] rounded-full bg-[#C8A45C]/12 blur-[140px] pointer-events-none" />

          <div className="preloader-content relative z-10 w-full max-w-7xl mx-auto flex flex-col items-center text-center">
            {/* 3D Simulated Woven Linen Cloth with Georgia Serif Quotation */}
            <WovenClothQuote />

            {/* Minimal Elegant Timer / Progress Bar */}
            <div className="preloader-progress-track w-44 sm:w-56 h-[2px] bg-[rgba(242,244,248,0.1)] rounded-full mt-2 overflow-hidden">
              <div className="preloader-progress w-full h-full bg-gradient-to-r from-[#8E1E24]/70 via-[#E8C87C] to-[#8E1E24]/70 origin-left" />
            </div>
          </div>

          {/* Skip button */}
          <button
            type="button"
            onClick={handleSkipPreloader}
            className="absolute bottom-6 right-6 font-mono text-[11px] tracking-[0.15em] uppercase text-[#A7AFBA]/60 hover:text-[#C8A45C] transition-colors duration-300"
          >
            Skip &rarr;
          </button>
        </div>
      )}

      {/* Main Content wrapper (avoid CSS transform here so position:fixed & GSAP pins work reliably) */}
      <div className={`relative transition-opacity duration-1000 ${isLoaded ? 'opacity-100' : 'opacity-0'}`}>
        {/* Top Scroll Progress Hairline */}
        <div
          aria-hidden="true"
          className="scroll-progress-bar fixed top-0 left-0 right-0 h-[2px] z-[80] origin-left scale-x-0 bg-gradient-to-r from-[#C8A45C] via-[#E5C37A] to-[#C8A45C] pointer-events-none"
        />

        {/* Grain overlay */}
        <div className="grain-overlay" />

        {/* Glitter particles */}
        <div ref={glitterRef} className="fixed inset-0 pointer-events-none z-10 overflow-hidden" />

        {/* Top Floating Glass Brand Tag (Desktop) */}
        <div className="top-hud-pill fixed top-5 left-6 z-40 hidden lg:flex items-center gap-2.5 font-mono text-xs tracking-[0.18em] text-[#F2F4F8]/85 backdrop-blur-xl px-4 py-2 rounded-full border border-white/10 bg-[rgba(14,18,26,0.65)] shadow-lg select-none pointer-events-auto">
          <span className="w-1.5 h-1.5 rounded-full bg-[#C8A45C] animate-pulse" />
          <span>S. YUVRAJ SINGH</span>
        </div>

        {/* Liquid Glass Floating Capsule Navbar with Falling Jelly Water Droplets */}
        <LiquidGlassNavbar
          heroRef={heroRef}
          workRef={workRef}
          aboutRef={aboutRef}
          experienceRef={experienceRef}
          certificationsRef={certificationsRef}
          contactRef={contactRef}
        />

        {/* Top Floating Availability Radar Tag (Desktop) */}
        <div className="top-hud-pill fixed top-5 right-6 z-40 hidden lg:flex items-center gap-2 font-mono text-[11px] tracking-[0.15em] text-[#A7AFBA] backdrop-blur-xl px-3.5 py-2 rounded-full border border-white/10 bg-[rgba(14,18,26,0.65)] shadow-lg select-none pointer-events-auto">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
          <span className="uppercase text-[10px] text-[#F2F4F8]/90 font-medium">Available</span>
        </div>

        {/* Section 1: Hero */}
        <section ref={heroRef} className="relative w-full min-h-screen md:h-screen overflow-hidden z-10">
          <div className="absolute inset-0 hero-bg">
            <div className="hero-parallax-bg absolute inset-[-24px] image-gold-tint">
              <img
                src={heroBgImg}
                alt="Hero background"
                decoding="async"
                className="w-full h-full object-cover"
              />
            </div>
            <div className="absolute inset-0 bg-gradient-to-r from-[#0B0C0F] via-[#0B0C0F]/80 to-transparent" />
            <div className="absolute inset-0 bg-gradient-to-t from-[#0B0C0F] via-transparent to-[#0B0C0F]/50" />

            {/* Lightweight GPU-Friendly Radial Gold Aura & Orbital Ring */}
            <div className="hero-aura-orb pointer-events-none absolute top-[16%] left-[8%] w-[320px] sm:w-[460px] h-[320px] sm:h-[460px] rounded-full bg-[radial-gradient(circle_at_center,rgba(200,164,92,0.18),transparent_68%)]" />
            <div className="hero-orbital-ring pointer-events-none hidden md:block absolute -right-[140px] -top-[120px] w-[540px] h-[540px] rounded-full border border-dashed border-[#C8A45C]/15" />
          </div>

          <div className="section-inner flex flex-col justify-center min-h-screen pt-20 pb-14 md:py-[6vh]">
            {/* Headline */}
            <div className="hero-headline relative z-20 max-w-full md:max-w-[62vw] md:mt-[8vh]">
              <div className="hero-eyebrow inline-flex items-center gap-2 px-3 py-1 rounded-full border border-[rgba(200,164,92,0.3)] bg-[rgba(200,164,92,0.08)] backdrop-blur-md mb-4">
                <span className="w-1.5 h-1.5 rounded-full bg-[#E5C37A] animate-pulse" />
                <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.18em] text-[#E5C37A]">
                  Full-Stack &amp; AI Engineer
                </span>
              </div>

              <div className="hero-headline-inner">
                <h1 className="text-[clamp(36px,5.2vw,78px)] font-bold uppercase tracking-[0.06em] leading-[1.06] text-[#F2F4F8] flex flex-col items-start gap-2">
                  <ElasticStretchText text="Creative" />
                  <ElasticStretchText text="*Developer*" />
                </h1>
              </div>

              <p className="hero-description text-[#A7AFBA] text-sm md:text-base mt-4 max-w-md leading-relaxed font-light">
                From pixels to production, I build seamless digital experiences that blend creativity and clean code.
              </p>
            </div>

            {/* CTA Row */}
            <div className="hero-cta flex flex-wrap gap-3 sm:gap-4 mt-7 sm:mt-8 relative z-20">
              <button
                onClick={() => scrollToSection(workRef)}
                className="btn-primary hero-shimmer-sweep flex items-center gap-2"
              >
                <Sparkles size={16} />
                Explore Work
              </button>
              <a
                href="https://drive.google.com/file/d/1uYP4oG0wECtcAfMej1FFGQHrTrqD1PkY/view?usp=drivesdk"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary flex items-center gap-2"
              >
                <FileText size={16} />
                View Resume
              </a>
              <a
                href="https://mail.google.com/mail/?view=cm&fs=1&to=yuvraj.singh.95928@gmail.com"
                target="_blank"
                rel="noopener noreferrer"
                className="btn-secondary flex items-center gap-2"
              >
                <Mail size={16} />
                Email Me
              </a>
            </div>

            {/* Right Card */}
            <div className="hero-card relative mt-8 w-full max-w-sm md:max-w-none md:mt-0 md:absolute md:right-[6vw] md:top-[18vh] md:w-[26vw] z-20">
              <div className="hero-card-float hero-shimmer-sweep card-glass rounded-xl p-5 sm:p-6 border border-[rgba(200,164,92,0.22)]">
                <p className="text-[#A7AFBA] text-sm leading-relaxed">
                  I craft websites, interactions, and systems—clean, fast, and memorable.
                </p>
                <div className="mt-4 flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-mono text-[#A7AFBA]">Available for work</span>
                </div>
              </div>
            </div>

            {/* Randomly Floating Animated Tech Stack Icons Below Right Card */}
            <HeroFloatingTechIcons isLoaded={isLoaded} />

            {/* Bottom Microcopy */}
            <div className="hero-microcopy absolute left-[6vw] bottom-[8vh] max-w-[34vw] z-20 hidden md:block">
              <p className="text-xs font-mono text-[#A7AFBA] leading-relaxed">
                Available for freelance & collaborations. Based in India, working worldwide.
              </p>
            </div>

            {/* Scroll Cue */}
            <div className="scroll-cue absolute right-[6vw] bottom-[6vh] hidden sm:flex flex-col items-center gap-2 z-20">
              <span className="text-[11px] font-mono uppercase tracking-[0.2em] text-[#A7AFBA]">Scroll</span>
              <span className="w-[1px] h-6 bg-gradient-to-b from-[#C8A45C] to-transparent" />
              <ChevronDown size={18} className="text-[#C8A45C] scroll-indicator" />
            </div>
          </div>
        </section>

        {/* Section 2: Selected Work (Alternating Layout & Animated Scroll Timeline) */}
        <ProjectsSection sectionRef={workRef} />

        {/* Section 3: About */}
        <section ref={aboutRef} className="relative w-full min-h-screen py-24 z-30 bg-[#0B0C0F]">
          <div className="px-[6vw]">
            <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
              <div className="about-image relative w-full max-w-[500px] lg:max-w-[530px] mx-auto lg:mx-0">
                {/* Lightweight Radial Gold Glow Behind Photo */}
                <div className="pointer-events-none absolute -inset-6 rounded-3xl bg-[radial-gradient(circle_at_center,rgba(200,164,92,0.22),transparent_68%)]" />

                <div className="relative rounded-3xl p-2.5 border border-[rgba(200,164,92,0.28)] bg-[rgba(16,19,26,0.6)] backdrop-blur-md shadow-[0_25px_80px_rgba(0,0,0,0.65)]">
                  <div className="image-gold-tint rounded-2xl overflow-hidden w-full h-[440px] sm:h-[540px] lg:h-[600px]">
                    <img
                      src={editYuvImg}
                      alt="About portrait"
                      decoding="async"
                      className="w-full h-full object-cover object-[center_20%] transition-transform duration-700 ease-out"
                    />
                  </div>
                </div>
              </div>

              <div className="about-content">
                <AnimatedHeading
                  eyebrow="About"
                  title="I build with *intention.*"
                  className="mb-4"
                />

                <div className="about-body">
                  <div className="quote-mark-anim quote-mark mt-4">"</div>

                  <div className="space-y-4 mt-4">
                    <p className="text-[#A7AFBA] leading-relaxed">
                      I'm Yuvraj Singh — a full-stack developer who enjoys turning ideas into
                      practical, intelligent digital experiences.
                    </p>

                    <p className="text-[#A7AFBA] leading-relaxed">
                      I work across modern web technologies, building clean interfaces,
                      scalable applications, and AI-powered solutions that solve real problems.
                    </p>

                    <p className="text-[#A7AFBA] leading-relaxed">
                      When I'm not building, I'm sharpening my skills in DSA, exploring new
                      technologies, and constantly finding better ways to build for the web.
                    </p>
                  </div>

                  <div className="about-cards flex flex-wrap gap-4 mt-8">
                    <div className="flex-1 min-w-[200px] p-4 bg-[rgba(200,164,92,0.08)] rounded-lg border border-[rgba(200,164,92,0.2)]">
                      <div className="flex items-center gap-3">
                        <Code2 size={20} className="text-[#C8A45C]" />
                        <div>
                          <p className="text-sm text-[#F2F4F8]">B.Tech 4th Year</p>
                          <p className="text-xs text-[#A7AFBA]">RIMT University | Panjab </p>
                        </div>
                      </div>
                    </div>
                    <a
                      href="https://drive.google.com/file/d/1uYP4oG0wECtcAfMej1FFGQHrTrqD1PkY/view?usp=drivesdk"
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hero-shimmer-sweep flex items-center gap-3 p-4 bg-[rgba(200,164,92,0.15)] hover:bg-[rgba(200,164,92,0.25)] transition-colors rounded-lg border border-[#C8A45C]"
                    >
                      <FileText size={20} className="text-[#C8A45C]" />
                      <span className="text-sm font-bold text-[#F2F4F8]">Download Resume</span>
                    </a>
                  </div>

                  <a
                    href="https://www.linkedin.com/in/singh-yuvraj2131/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 mt-6 link-gold text-sm"
                  >
                    Read more on LinkedIn
                    <ExternalLink size={14} />
                  </a>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3.2: Experience & Leadership */}
        <ExperienceSection sectionRef={experienceRef} />

        {/* Section 3.5: Tech Stack */}
        <TechStackSection sectionRef={techStackRef} />

        {/* Section 4: Certifications & Competitions */}
        <CertificationsSection sectionRef={certificationsRef} />



        {/* Section 6: Badges & Milestones Accordion Showcase */}
        <BadgesShowcaseSection sectionRef={testimonialsRef} />

        {/* Section 7: Animated Contact Hub & Footer */}
        <ContactSection sectionRef={contactRef} />

        {/* Interactive AI Voice Navigation Agent */}
        <VoiceAIAgent
          heroRef={heroRef}
          workRef={workRef}
          aboutRef={aboutRef}
          experienceRef={experienceRef}
          techStackRef={techStackRef}
          certificationsRef={certificationsRef}
          testimonialsRef={testimonialsRef}
          contactRef={contactRef}
        />
      </div>
    </>
  );
}

export default App;
