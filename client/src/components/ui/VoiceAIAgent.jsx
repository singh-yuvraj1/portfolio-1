import React, { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Mic,
  MicOff,
  Sparkles,
  Volume2,
  VolumeX,
  X,
  Compass,
  CornerDownLeft,
  FolderGit2,
  Briefcase,
  Layers,
  Award,
  User,
  Mail,
  FileText,
  ArrowUp,
  ShieldCheck,
  ExternalLink
} from 'lucide-react';

const PROJECT_VOICE_MAP = [
  { id: 'hiremind', title: 'HireMind-AI', keywords: ['hiremind', 'hire mind'] },
  { id: 'tasktitan', title: 'TaskTitan-AI', keywords: ['tasktitan', 'task titan', 'kai'] },
  { id: 'hungrybites', title: 'Hungry Bites', keywords: ['hungry', 'safewalk'] },
  { id: 'aiattend', title: 'Ai attendance System', keywords: ['attendance', 'attend', 'report'] },
  { id: 'codestudio', title: 'Code Studio', keywords: ['code studio', 'codestudio', 'capsule'] },
  { id: 'qrmaker', title: 'Qr Maker', keywords: ['qr maker', 'qrmaker', 'qr'] },
  { id: 'sudukulab', title: 'Suduko Lab', keywords: ['sudoku', 'suduko', 'slab'] }
];

/**
 * VoiceAIAgent
 * Reliable, glitch-free AI Voice Navigator for Yuvraj's portfolio.
 * Uses mutable refs to keep Web Speech API stable across state updates,
 * filters self-speech feedback loops, gracefully handles browser/network blocks,
 * and offers one-tap navigation chips + text command search as instant fallbacks.
 */
export const VoiceAIAgent = ({
  heroRef,
  workRef,
  aboutRef,
  experienceRef,
  techStackRef,
  certificationsRef,
  testimonialsRef,
  contactRef,
  resumeUrl = 'https://drive.google.com/file/d/1uYP4oG0wECtcAfMej1FFGQHrTrqD1PkY/view?usp=drivesdk'
}) => {
  const [isOpen, setIsOpen] = useState(false);
  const [isListening, setIsListening] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [transcript, setTranscript] = useState('');
  const [statusMessage, setStatusMessage] = useState('Ready for your command');
  const [lastAction, setLastAction] = useState(null);
  const [pendingLink, setPendingLink] = useState(null);
  const [textInput, setTextInput] = useState('');
  const [hasSpeechSupport, setHasSpeechSupport] = useState(true);

  // Mutable refs prevent stale closures & avoid re-initializing SpeechRecognition on state changes
  const isListeningRef = useRef(false);
  const isSpeakingRef = useRef(false);
  const isMutedRef = useRef(false);
  const recognitionRef = useRef(null);
  const inputRef = useRef(null);
  const restartTimeoutRef = useRef(null);
  const speechTimeoutRef = useRef(null);
  const lastActionTimeoutRef = useRef(null);
  const transcriptClearTimeoutRef = useRef(null);
  const lastActionTimeRef = useRef(0);
  const executeCommandRef = useRef(null);

  isMutedRef.current = isMuted;

  const QUICK_COMMANDS = [
    { label: 'Projects', icon: FolderGit2, command: 'open projects' },
    { label: 'Experience', icon: Briefcase, command: 'go to experience' },
    { label: 'Skills', icon: Layers, command: 'show tech stack' },
    { label: 'Certifications', icon: Award, command: 'show certifications' },
    { label: 'Badges', icon: ShieldCheck, command: 'show badges' },
    { label: 'About', icon: User, command: 'about me' },
    { label: 'Contact', icon: Mail, command: 'contact yuvraj' },
    { label: 'Resume', icon: FileText, command: 'download resume' },
    { label: 'Top', icon: ArrowUp, command: 'scroll to top' }
  ];

  const showActionToast = useCallback((label) => {
    setLastAction(label);
    if (lastActionTimeoutRef.current) clearTimeout(lastActionTimeoutRef.current);
    lastActionTimeoutRef.current = setTimeout(() => {
      setLastAction(null);
    }, 3200);
  }, []);

  // Pre-warm voices list in Chrome/Edge
  useEffect(() => {
    if (!('speechSynthesis' in window)) return;
    const warmVoices = () => window.speechSynthesis.getVoices();
    warmVoices();
    window.speechSynthesis.addEventListener?.('voiceschanged', warmVoices);
    return () => {
      window.speechSynthesis.removeEventListener?.('voiceschanged', warmVoices);
    };
  }, []);

  // Voice synthesis feedback with clean echo suppression & timeout cleanup
  const speakResponse = useCallback((text) => {
    if (isMutedRef.current || !('speechSynthesis' in window)) return;

    try {
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      window.speechSynthesis.cancel();
      window.speechSynthesis.resume?.();

      const utterance = new SpeechSynthesisUtterance(text);
      utterance.rate = 1.05;
      utterance.pitch = 1.0;

      // Retain reference so Chrome GC does not drop utterance mid-speech
      window.__voice_utterance = utterance;

      const voices = window.speechSynthesis.getVoices();
      const naturalVoice = voices.find(
        (v) =>
          v.lang.startsWith('en') &&
          (v.name.includes('Natural') ||
            v.name.includes('Google') ||
            v.name.includes('Samantha') ||
            v.name.includes('David'))
      );
      if (naturalVoice) utterance.voice = naturalVoice;

      isSpeakingRef.current = true;
      setIsSpeaking(true);

      const finishSpeech = () => {
        if (speechTimeoutRef.current) {
          clearTimeout(speechTimeoutRef.current);
          speechTimeoutRef.current = null;
        }
        isSpeakingRef.current = false;
        setIsSpeaking(false);
      };

      utterance.onend = finishSpeech;
      utterance.onerror = finishSpeech;
      speechTimeoutRef.current = setTimeout(finishSpeech, 3800);

      window.speechSynthesis.speak(utterance);
    } catch (e) {
      console.warn('Speech synthesis error:', e);
      isSpeakingRef.current = false;
      setIsSpeaking(false);
    }
  }, []);

  // Smooth scroll utility with navbar offset
  const scrollToRef = useCallback(
    (ref, sectionName, spokenText) => {
      if (ref && ref.current) {
        const navOffset = 75;
        const elementPosition = ref.current.getBoundingClientRect().top;
        const offsetPosition = elementPosition + window.pageYOffset - navOffset;

        window.scrollTo({
          top: Math.max(0, offsetPosition),
          behavior: 'smooth'
        });

        setPendingLink(null);
        setStatusMessage(`Navigating to ${sectionName}...`);
        showActionToast(`Opened ${sectionName}`);
        speakResponse(spokenText || `Opening ${sectionName}.`);
        return true;
      }
      return false;
    },
    [showActionToast, speakResponse]
  );

  const openExternalSafe = useCallback((url, label) => {
    const win = window.open(url, '_blank', 'noopener,noreferrer');
    if (!win) {
      setPendingLink({ url, label });
      setStatusMessage(`Popup blocked — click "${label}" below to open.`);
    } else {
      setPendingLink(null);
    }
  }, []);

  // Main natural-language navigation intent parser
  const executeCommand = useCallback(
    (commandText, shouldSpeakFallback = true) => {
      const raw = (commandText || '').toLowerCase().trim();
      if (!raw) return false;

      // 0. Specific Project Lookup (rotates 3D carousel directly to project)
      const matchedProject = PROJECT_VOICE_MAP.find((proj) =>
        proj.keywords.some((kw) => raw.includes(kw))
      );
      if (matchedProject) {
        const action = raw.includes('live') || raw.includes('demo')
          ? 'live'
          : raw.includes('github') || raw.includes('code') || raw.includes('repo')
          ? 'github'
          : null;

        window.dispatchEvent(
          new CustomEvent('voice-open-project', {
            detail: { projectId: matchedProject.id, action }
          })
        );
        setPendingLink(null);
        setStatusMessage(`Focusing ${matchedProject.title}...`);
        showActionToast(`Opened ${matchedProject.title}`);
        speakResponse(`Opening ${matchedProject.title}.`);
        return true;
      }

      // 1. Projects Section
      if (
        raw.includes('project') ||
        raw.includes('work') ||
        raw.includes('portfolio') ||
        raw.includes('app') ||
        raw.includes('build') ||
        raw.includes('case study')
      ) {
        return scrollToRef(workRef, 'Selected Projects', 'Opening Selected Projects.');
      }

      // 2. Experience & Leadership
      if (
        raw.includes('experience') ||
        raw.includes('intern') ||
        raw.includes('training') ||
        raw.includes('career') ||
        raw.includes('leadership') ||
        raw.includes('job') ||
        raw.includes('ansh') ||
        raw.includes('gfg') ||
        raw.includes('geeksforgeeks') ||
        raw.includes('ambassador') ||
        raw.includes('mantri')
      ) {
        return scrollToRef(
          experienceRef,
          'Experience & Leadership',
          'Taking you to Experience and Leadership.'
        );
      }

      // 3. Tech Stack & Skills
      if (
        raw.includes('tech stack') ||
        raw.includes('stack') ||
        raw.includes('skill') ||
        raw.includes('technolog') ||
        raw.includes('language') ||
        raw.includes('tools') ||
        raw.includes('framework')
      ) {
        return scrollToRef(techStackRef, 'Tech Stack', 'Displaying Tech Stack and Skills.');
      }

      // 4. Badges & Milestones
      if (raw.includes('badge') || raw.includes('milestone') || raw.includes('leetcode')) {
        if (testimonialsRef && testimonialsRef.current) {
          return scrollToRef(
            testimonialsRef,
            'Badges & Milestones',
            'Opening Badges and Milestones.'
          );
        }
        return scrollToRef(certificationsRef, 'Certifications', 'Opening Certifications.');
      }

      // 5. Certifications & Credentials
      if (
        raw.includes('certif') ||
        raw.includes('credential') ||
        raw.includes('award') ||
        raw.includes('achievement') ||
        raw.includes('aws') ||
        raw.includes('hackathon')
      ) {
        return scrollToRef(
          certificationsRef,
          'Certifications',
          'Opening Certifications and Credentials.'
        );
      }

      // 6. About Section
      if (
        raw.includes('about') ||
        raw.includes('who are you') ||
        raw.includes('who is yuvraj') ||
        raw.includes('bio') ||
        raw.includes('background') ||
        raw.includes('introduce') ||
        raw.includes('story') ||
        raw.includes('profile')
      ) {
        return scrollToRef(aboutRef, 'About Section', 'Here is the About section and background.');
      }

      // 7. Contact & Hiring
      if (
        raw.includes('contact') ||
        raw.includes('hire') ||
        raw.includes('email') ||
        raw.includes('reach') ||
        raw.includes('touch') ||
        raw.includes('message') ||
        raw.includes('talk') ||
        raw.includes('say hi')
      ) {
        return scrollToRef(contactRef, 'Contact Hub', 'Navigating to Contact Hub.');
      }

      // 8. Resume
      if (raw.includes('resume') || raw.includes('cv') || raw.includes('curriculum')) {
        setStatusMessage('Opening Yuvraj’s Resume...');
        showActionToast('Opened Resume');
        speakResponse('Opening Yuvraj’s resume.');
        openExternalSafe(resumeUrl, 'Open Resume');
        return true;
      }

      // 9. Scroll to Top / Hero
      if (
        raw.includes('top') ||
        raw.includes('home') ||
        raw.includes('start') ||
        raw.includes('begin') ||
        raw.includes('back to top')
      ) {
        if (heroRef && heroRef.current) {
          heroRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else {
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }
        setPendingLink(null);
        setStatusMessage('Scrolled to Top');
        showActionToast('Scrolled to Top');
        speakResponse('Scrolling back to the top.');
        return true;
      }

      // 10. Scroll Down
      if (raw.includes('scroll down') || raw.includes('go down') || raw.includes('page down')) {
        window.scrollBy({ top: window.innerHeight * 0.8, behavior: 'smooth' });
        setStatusMessage('Scrolling down...');
        showActionToast('Scrolled Down');
        speakResponse('Scrolling down.');
        return true;
      }

      // 11. Scroll Up
      if (raw.includes('scroll up') || raw.includes('go up') || raw.includes('page up')) {
        window.scrollBy({ top: -window.innerHeight * 0.8, behavior: 'smooth' });
        setStatusMessage('Scrolling up...');
        showActionToast('Scrolled Up');
        speakResponse('Scrolling up.');
        return true;
      }

      // 12. GitHub / LinkedIn
      if (raw.includes('github') || raw.includes('git') || raw.includes('repo')) {
        setStatusMessage('Opening GitHub Profile...');
        showActionToast('Opened GitHub');
        speakResponse('Opening GitHub profile.');
        openExternalSafe('https://github.com/singh-yuvraj1', 'Open GitHub');
        return true;
      }

      if (raw.includes('linkedin')) {
        setStatusMessage('Opening LinkedIn Profile...');
        showActionToast('Opened LinkedIn');
        speakResponse('Opening LinkedIn profile.');
        openExternalSafe('https://www.linkedin.com/in/singh-yuvraj2131/', 'Open LinkedIn');
        return true;
      }

      // 13. Close / Minimize
      if (raw.includes('close') || raw.includes('minimize') || raw.includes('hide')) {
        setIsOpen(false);
        speakResponse('Minimizing voice navigator.');
        return true;
      }

      // 14. Mute / Unmute
      if (raw.includes('unmute') || raw.includes('speak')) {
        isMutedRef.current = false;
        setIsMuted(false);
        setStatusMessage('Audio feedback enabled');
        speakResponse('Audio feedback enabled.');
        return true;
      }

      if (raw.includes('mute') || raw.includes('quiet') || raw.includes('silent')) {
        window.speechSynthesis?.cancel();
        isSpeakingRef.current = false;
        setIsSpeaking(false);
        isMutedRef.current = true;
        setIsMuted(true);
        setStatusMessage('Audio feedback muted');
        return true;
      }

      if (shouldSpeakFallback) {
        setStatusMessage(`Heard: "${commandText}" • Try "open projects" or "skills"`);
        speakResponse("I didn't recognize that section. Try saying 'open projects' or 'skills'.");
      }

      return false;
    },
    [
      heroRef,
      workRef,
      experienceRef,
      techStackRef,
      certificationsRef,
      testimonialsRef,
      aboutRef,
      contactRef,
      resumeUrl,
      scrollToRef,
      openExternalSafe,
      showActionToast,
      speakResponse
    ]
  );

  executeCommandRef.current = executeCommand;

  // Initialize SpeechRecognition exactly once on mount
  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      setHasSpeechSupport(false);
      setStatusMessage('Voice recognition unsupported in this browser. Tap shortcuts or type below!');
      return;
    }

    try {
      const recognition = new SpeechRecognition();
      recognition.continuous = true;
      recognition.interimResults = true;
      recognition.lang = 'en-US';
      recognition.maxAlternatives = 1;

      recognition.onstart = () => {
        setIsListening(true);
        isListeningRef.current = true;
        setStatusMessage('Listening... Speak a command');
      };

      recognition.onresult = (event) => {
        if (isSpeakingRef.current) return;

        let interimText = '';
        let finalText = '';

        for (let i = event.resultIndex; i < event.results.length; ++i) {
          const textChunk = event.results[i][0].transcript;
          if (event.results[i].isFinal) {
            finalText += textChunk;
          } else {
            interimText += textChunk;
          }
        }

        const activeText = (finalText || interimText).trim();
        if (!activeText) return;

        setTranscript(activeText);

        const now = Date.now();
        if (now - lastActionTimeRef.current > 1200) {
          const matched = executeCommandRef.current?.(activeText, false);
          if (matched) {
            lastActionTimeRef.current = now;
            if (transcriptClearTimeoutRef.current) clearTimeout(transcriptClearTimeoutRef.current);
            transcriptClearTimeoutRef.current = setTimeout(() => setTranscript(''), 2000);
          } else if (finalText) {
            setStatusMessage(`Heard: "${finalText.trim()}" • Try "projects" or "skills"`);
          }
        }
      };

      recognition.onerror = (event) => {
        if (event.error === 'no-speech' || event.error === 'aborted') {
          return;
        }
        isListeningRef.current = false;
        setIsListening(false);
        if (restartTimeoutRef.current) {
          clearTimeout(restartTimeoutRef.current);
          restartTimeoutRef.current = null;
        }

        if (event.error === 'not-allowed') {
          setStatusMessage('Microphone blocked. Allow mic access in browser settings.');
        } else if (event.error === 'audio-capture') {
          setStatusMessage('No microphone found or mic is busy in another app.');
        } else if (event.error === 'network' || event.error === 'service-not-allowed') {
          setStatusMessage('Speech engine unavailable (network/browser block). Tap shortcuts or type below.');
        } else {
          setStatusMessage(`Speech status: ${event.error}. Use shortcuts or type below.`);
        }
      };

      recognition.onend = () => {
        if (isListeningRef.current) {
          if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
          restartTimeoutRef.current = setTimeout(() => {
            if (isListeningRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (e) {
                // Ignore if already started
              }
            }
          }, 250);
        } else {
          setIsListening(false);
        }
      };

      recognitionRef.current = recognition;
    } catch (err) {
      console.warn('SpeechRecognition init error:', err);
      setHasSpeechSupport(false);
      setStatusMessage('Voice engine could not start. Use shortcuts or type below.');
    }

    return () => {
      isListeningRef.current = false;
      if (restartTimeoutRef.current) clearTimeout(restartTimeoutRef.current);
      if (speechTimeoutRef.current) clearTimeout(speechTimeoutRef.current);
      if (lastActionTimeoutRef.current) clearTimeout(lastActionTimeoutRef.current);
      if (transcriptClearTimeoutRef.current) clearTimeout(transcriptClearTimeoutRef.current);
      if (recognitionRef.current) {
        try {
          recognitionRef.current.abort();
        } catch (e) {}
      }
      window.speechSynthesis?.cancel();
    };
  }, []);

  // Safe mic start / pause toggle
  const toggleListening = () => {
    const recognition = recognitionRef.current;
    if (!recognition) {
      setStatusMessage('Voice recognition unsupported. Tap shortcuts or type below.');
      return;
    }

    if (isListeningRef.current) {
      isListeningRef.current = false;
      setIsListening(false);
      if (restartTimeoutRef.current) {
        clearTimeout(restartTimeoutRef.current);
        restartTimeoutRef.current = null;
      }
      try {
        recognition.stop();
      } catch (e) {}
      setStatusMessage('Mic paused • Click mic to speak');
    } else {
      isListeningRef.current = true;
      setIsListening(true);
      setStatusMessage('Starting microphone...');
      try {
        recognition.start();
      } catch (err) {
        if (err?.name === 'InvalidStateError') {
          try {
            recognition.abort();
          } catch (e) {}
          setTimeout(() => {
            if (isListeningRef.current && recognitionRef.current) {
              try {
                recognitionRef.current.start();
              } catch (e) {
                isListeningRef.current = false;
                setIsListening(false);
                setStatusMessage('Could not start mic. Tap mic again or type below.');
              }
            }
          }, 180);
        } else {
          isListeningRef.current = false;
          setIsListening(false);
          setStatusMessage('Could not access mic. Tap shortcuts or type below.');
        }
      }
    }
  };

  const handleTextSubmit = (e) => {
    e.preventDefault();
    if (!textInput.trim()) return;
    executeCommand(textInput, true);
    setTextInput('');
  };

  return (
    <>
      {/* ========================================================
          FLOATING AI AGENT TRIGGER (Gold Luxury Glass Capsule)
          ======================================================== */}
      <div className="fixed bottom-5 sm:bottom-7 right-5 sm:right-7 z-50 flex flex-col items-end pointer-events-auto select-none">
        {/* Floating Quick Action Toast */}
        <AnimatePresence>
          {lastAction && (
            <motion.div
              initial={{ opacity: 0, y: 10, scale: 0.9 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 10, scale: 0.9 }}
              transition={{ duration: 0.25 }}
              className="mb-3 px-3.5 py-1.5 rounded-full bg-[rgba(14,18,26,0.95)] border border-[#C8A45C]/40 text-[#E5C37A] font-mono text-[11px] shadow-[0_10px_30px_rgba(0,0,0,0.6)] backdrop-blur-xl flex items-center gap-2"
            >
              <Sparkles size={12} className="text-[#C8A45C] animate-pulse" />
              <span>{lastAction}</span>
            </motion.div>
          )}
        </AnimatePresence>

        {/* Main Floating Trigger Button */}
        {!isOpen && (
          <motion.button
            initial={{ scale: 0.85, opacity: 0 }}
            animate={{ scale: 1, opacity: 1 }}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            type="button"
            onClick={() => {
              setIsOpen(true);
              if (hasSpeechSupport && !isListeningRef.current) {
                toggleListening();
              }
            }}
            className="group relative flex items-center gap-3 px-3.5 sm:px-4 py-2.5 sm:py-3 rounded-full bg-[rgba(14,18,26,0.92)] border border-[rgba(200,164,92,0.4)] shadow-[0_15px_45px_rgba(0,0,0,0.7)] backdrop-blur-2xl transition-all duration-300 hover:border-[#C8A45C] hover:shadow-[0_15px_45px_rgba(200,164,92,0.3)]"
            title="Open AI Voice Navigator"
          >
            {/* Luminous Glow Halo */}
            <span className="absolute -inset-1 rounded-full bg-gradient-to-r from-[#C8A45C]/25 via-[#E5C37A]/35 to-[#C8A45C]/20 blur-md opacity-70 group-hover:opacity-100 transition-opacity -z-10" />

            {/* Glowing AI Voice Orb */}
            <div className="relative w-8 h-8 rounded-full bg-gradient-to-br from-[#C8A45C] to-[#8C6A28] p-[1.5px] shadow-[0_0_15px_rgba(200,164,92,0.5)] flex items-center justify-center">
              <div className="w-full h-full rounded-full bg-[#0B0C0F] flex items-center justify-center">
                {isListening ? (
                  <div className="flex items-center gap-0.5">
                    <span className="w-1 h-3 rounded-full bg-[#E5C37A] animate-pulse" />
                    <span className="w-1 h-4 rounded-full bg-[#C8A45C] animate-pulse delay-75" />
                    <span className="w-1 h-2 rounded-full bg-[#E5C37A] animate-pulse delay-150" />
                  </div>
                ) : (
                  <Mic size={15} className="text-[#E5C37A] group-hover:scale-110 transition-transform" />
                )}
              </div>
            </div>

            {/* Label & Status */}
            <div className="flex flex-col text-left pr-1">
              <span className="font-mono text-[9px] uppercase tracking-[0.2em] text-[#C8A45C] font-semibold flex items-center gap-1.5">
                <span
                  className={`w-1.5 h-1.5 rounded-full ${
                    isListening ? 'bg-emerald-400 animate-ping' : 'bg-[#C8A45C] animate-pulse'
                  }`}
                />
                {isListening ? 'Listening' : 'AI Agent'}
              </span>
              <span className="font-mono text-xs font-bold text-[#F2F4F8] tracking-wide">
                Voice Navigator
              </span>
            </div>
          </motion.button>
        )}

        {/* ========================================================
            EXPANDED AI VOICE ASSISTANT CARD / TERMINAL
            ======================================================== */}
        <AnimatePresence>
          {isOpen && (
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.92, y: 20 }}
              transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
              className="w-[92vw] sm:w-[380px] max-w-[420px] rounded-3xl bg-[rgba(14,18,26,0.97)] border border-[rgba(200,164,92,0.4)] shadow-[0_25px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl p-5 flex flex-col gap-3.5 text-[#F2F4F8] relative overflow-hidden"
            >
              {/* Top Atmospheric Aura */}
              <div className="pointer-events-none absolute -top-20 -right-20 w-44 h-44 rounded-full bg-[#C8A45C]/15 blur-3xl" />
              <div className="pointer-events-none absolute -bottom-20 -left-20 w-44 h-44 rounded-full bg-[#E5C37A]/10 blur-3xl" />

              {/* Header Bar */}
              <div className="flex items-center justify-between pb-3 border-b border-white/10 relative z-10">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-[#C8A45C]/15 border border-[#C8A45C]/35 flex items-center justify-center text-[#E5C37A]">
                    <Compass size={16} />
                  </div>
                  <div>
                    <h4 className="font-mono text-xs font-bold text-[#F2F4F8] tracking-wider uppercase flex items-center gap-1.5">
                      AI Voice Navigator
                      <span
                        className={`px-1.5 py-0.2 rounded text-[9px] font-mono ${
                          isSpeaking
                            ? 'bg-emerald-500/20 text-emerald-300'
                            : isListening
                            ? 'bg-[#C8A45C]/20 text-[#E5C37A]'
                            : 'bg-white/10 text-[#A7AFBA]'
                        }`}
                      >
                        {isSpeaking ? 'Speaking' : isListening ? 'Live' : 'Paused'}
                      </span>
                    </h4>
                    <span className="font-mono text-[10px] text-[#A7AFBA] block">
                      Speak or tap any section below
                    </span>
                  </div>
                </div>

                <div className="flex items-center gap-1">
                  {/* Mute Speech Synthesis Audio */}
                  <button
                    type="button"
                    onClick={() => {
                      const next = !isMuted;
                      isMutedRef.current = next;
                      setIsMuted(next);
                      if (next) {
                        window.speechSynthesis?.cancel();
                        isSpeakingRef.current = false;
                        setIsSpeaking(false);
                      }
                    }}
                    className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#A7AFBA] hover:text-[#C8A45C] hover:bg-white/10 transition-colors"
                    title={isMuted ? 'Unmute voice responses' : 'Mute voice responses'}
                  >
                    {isMuted ? <VolumeX size={14} /> : <Volume2 size={14} />}
                  </button>

                  {/* Close Expanded Card */}
                  <button
                    type="button"
                    onClick={() => setIsOpen(false)}
                    className="w-7 h-7 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center text-[#A7AFBA] hover:text-[#F2F4F8] hover:bg-white/10 transition-colors"
                    title="Minimize"
                  >
                    <X size={14} />
                  </button>
                </div>
              </div>

              {/* Live Waveform & Listening State Visualizer */}
              <div className="relative z-10 p-4 rounded-2xl bg-[#0B0C0F]/90 border border-white/5 flex flex-col items-center justify-center gap-2.5">
                {/* Visualizer Pulsing Core */}
                <div className="relative flex items-center justify-center py-1">
                  {isListening && (
                    <>
                      <motion.div
                        animate={{ scale: [1, 1.45, 1], opacity: [0.6, 0, 0.6] }}
                        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
                        className="absolute w-20 h-20 rounded-full border border-[#C8A45C]/40"
                      />
                      <motion.div
                        animate={{ scale: [1, 1.25, 1], opacity: [0.8, 0.2, 0.8] }}
                        transition={{ duration: 1.5, repeat: Infinity, ease: 'easeInOut', delay: 0.3 }}
                        className="absolute w-16 h-16 rounded-full bg-[#C8A45C]/10"
                      />
                    </>
                  )}

                  <button
                    type="button"
                    onClick={toggleListening}
                    className={`relative w-14 h-14 rounded-full flex items-center justify-center transition-all duration-300 shadow-lg ${
                      isListening
                        ? 'bg-gradient-to-br from-[#C8A45C] to-[#997633] text-[#0B0C0F] scale-105 shadow-[0_0_25px_rgba(200,164,92,0.6)]'
                        : 'bg-white/10 text-[#A7AFBA] hover:text-[#F2F4F8] hover:bg-white/15'
                    }`}
                    title={isListening ? 'Click to stop listening' : 'Click to speak'}
                  >
                    {isListening ? (
                      <Mic size={22} className="animate-pulse text-[#0B0C0F]" />
                    ) : (
                      <MicOff size={20} />
                    )}
                  </button>
                </div>

                {/* Animated Vocal Bars */}
                {isListening ? (
                  <div className="flex items-center gap-1 h-4">
                    {[10, 16, 22, 14, 18, 24, 12, 16].map((h, i) => (
                      <motion.span
                        key={i}
                        animate={{ height: [4, h, 4] }}
                        transition={{
                          duration: 0.55 + i * 0.08,
                          repeat: Infinity,
                          repeatType: 'reverse',
                          ease: 'easeInOut'
                        }}
                        className="w-1 rounded-full bg-[#E5C37A]"
                      />
                    ))}
                  </div>
                ) : (
                  <span className="font-mono text-[10px] text-[#A7AFBA] uppercase tracking-wider">
                    Mic paused • Click to start
                  </span>
                )}

                {/* Status Message & Live Hearing Subtitle */}
                <div className="text-center px-2 w-full">
                  <p className="font-mono text-xs text-[#E5C37A] font-medium leading-relaxed">
                    {statusMessage}
                  </p>
                  {transcript && isListening && (
                    <div className="mt-1.5 px-3 py-1 rounded-lg bg-white/5 border border-white/10 flex items-center justify-center gap-1.5">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#C8A45C] animate-ping" />
                      <span className="font-mono text-[11px] text-[#F2F4F8] truncate max-w-[280px]">
                        "{transcript}"
                      </span>
                    </div>
                  )}
                  {pendingLink && (
                    <a
                      href={pendingLink.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      onClick={() => setPendingLink(null)}
                      className="mt-2 inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#C8A45C] text-[#0B0C0F] font-mono text-[11px] font-bold hover:bg-[#E5C37A] transition-colors"
                    >
                      <span>{pendingLink.label}</span>
                      <ExternalLink size={12} />
                    </a>
                  )}
                </div>
              </div>

              {/* One-Tap Navigation Shortcuts */}
              <div className="relative z-10 flex flex-col gap-1.5">
                <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-[#A7AFBA]/80 block px-1">
                  Instant Navigation Shortcuts
                </span>
                <div className="grid grid-cols-3 gap-1.5">
                  {QUICK_COMMANDS.map((cmd, idx) => {
                    const Icon = cmd.icon;
                    return (
                      <button
                        key={idx}
                        type="button"
                        onClick={() => executeCommand(cmd.command, true)}
                        className="flex items-center gap-1.5 px-2.5 py-1.5 rounded-xl border border-white/10 bg-white/5 hover:bg-[#C8A45C]/15 hover:border-[#C8A45C]/40 text-[#F2F4F8] hover:text-[#E5C37A] font-mono text-[11px] transition-all duration-200"
                      >
                        <Icon size={12} className="text-[#C8A45C] shrink-0" />
                        <span className="truncate">{cmd.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Text Input Fallback Bar */}
              <form
                onSubmit={handleTextSubmit}
                className="relative z-10 flex items-center gap-2 pt-2 border-t border-white/10"
              >
                <div className="relative flex-1">
                  <input
                    ref={inputRef}
                    type="text"
                    value={textInput}
                    onChange={(e) => setTextInput(e.target.value)}
                    placeholder="Or type 'open projects'..."
                    className="w-full px-3 py-2 rounded-xl bg-white/5 border border-white/10 text-xs font-mono text-[#F2F4F8] placeholder-[#A7AFBA]/60 focus:outline-none focus:border-[#C8A45C] focus:bg-white/10 transition-colors"
                  />
                </div>
                <button
                  type="submit"
                  disabled={!textInput.trim()}
                  className="px-3 py-2 rounded-xl bg-[#C8A45C] text-[#0B0C0F] font-mono text-xs font-bold hover:bg-[#E5C37A] disabled:opacity-40 disabled:hover:bg-[#C8A45C] transition-all flex items-center justify-center shrink-0"
                  title="Execute command"
                >
                  <CornerDownLeft size={14} />
                </button>
              </form>
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </>
  );
};

export default VoiceAIAgent;
