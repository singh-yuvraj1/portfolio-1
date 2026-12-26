import { useState, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Trophy,
  Award,
  Code2,
  Cloud,
  Brain,
  Sparkles,
  ExternalLink,
  CheckCircle2,
  X,
  ShieldCheck,
  Calendar,
  Building,
  ChevronRight,
  ChevronLeft,
  Copy,
  Check
} from 'lucide-react';
import AnimatedHeading from './ui/AnimatedHeading';

// Category data across 5 curated credential tracks
const CERTIFICATION_CATEGORIES = [
  {
    id: 'hackathon',
    title: 'Hackathons',
    badge: 'University & National Level',
    icon: Trophy,
    highlight: '5 Major Hackathons',
    color: '#E5C37A',
    description:
      'Rapid prototyping, high-pressure problem solving, and building AI/full-stack MVPs under 24-48 hour deadlines.',
    certificates: [
      {
        id: 'hack-sih',
        title: 'OpenAI Codex Hackathon',
        issuer: 'OpenAI * NamasteDev.com',
        date: '2026',
        credentialId: '967EDEB51961331EEA091E4E',
        credentialUrl: 'https://www.sih.gov.in/',
        type: 'Top 30%',
        image: '/cert_pics/open_ai.jpeg',
        description:
          'Finished in the top 30% of 2,989 participants in the OpenAI Codex Hackathon for building an AI-powered Task Management system.',
        skills: ['AI / KAI AI', 'Express', 'React', 'Problem Solving']
      },
      {
        id: 'hack-web-blitz',
        title: 'Meta PyTorch OpenEnv Hackathon',
        issuer: 'Scaler School of Technology * Unstop',
        date: '2025',
        credentialId: 'METAPYT-OPENV-8752',
        credentialUrl: 'https://github.com/singh-yuvraj1',
        type: 'Participation',
        image: '/cert_pics/open_env.jpeg',
        description:
          'Participated in the Meta PyTorch OpenEnv Hackathon x Scaler School of Technology, building a pandemic report generator using ML.',
        skills: ['Machine Learning', 'PyTorch', 'Frontend', 'Backend']
      },
      {
        id: 'hack-roboman',
        title: 'ROBOMAN AI 2026 / Next Quantum 3.0',
        issuer: 'Gulzar Group of Institutions * GDG On Campus * EduSkills',
        date: 'Feb 2026',
        credentialId: 'GGI-ROBOMAN-AI-2026',
        credentialUrl: 'https://github.com/singh-yuvraj1',
        type: 'Vibe Coding Hackathon',
        image: '/cert_pics/WhatsApp Image 2026-12-16 at 8.41.08 PM.jpeg',
        description:
          'Participated in ROBOMAN AI 2026 / Next Quantum 3.0 Vibe Coding Hackathon (19-20 Feb 2026) organized by Department of CSE, GGI Khanna in collaboration with GDG On Campus & EduSkills.',
        skills: ['Vibe Coding', 'AI Prototyping', 'Rapid Execution', 'Problem Solving']
      },
      {
        id: 'hack-innovatex',
        title: 'Vibe 2 Ship',
        issuer: 'Coding Ninjas * Google for Developers',
        date: '2026',
        credentialId: 'INX-AI-9921-RUNNERUP',
        credentialUrl: 'https://drive.google.com/file/d/1F_fiBr9ZVvL6yphqhw70-4Aj0zOsDSgJ/view?usp=drivesdk',
        type: '1st Runner Up',
        description:
          'Developed TaskTitan-AI, an intelligent productivity coach with deadline-rescue mode, finishing 2nd out of 140+ participating engineering teams.',
        skills: ['Generative AI', 'Supabase', 'Python', 'System Architecture']
      },
      {
        id: 'hack-devpost',
        title: 'GGI OpenAI Hackathon',
        issuer: 'Gulzar Group Of Institutes',
        date: '2025',
        credentialId: 'DEVPOST-GLB-5531',
        credentialUrl: 'https://github.com/singh-yuvraj1/task-management',
        type: 'Top 5%',
        description:
          'Engineered HireMind-AI, an intelligent ATS & interview simulation platform that prepares students for modern engineering hiring loops.',
        skills: ['NLP', 'React', 'Node.js', 'Tailwind CSS']
      }
    ]
  },
  {
    id: 'university',
    title: 'University Competitions',
    badge: 'Campus & State Honors',
    icon: Award,
    highlight: 'Top Collegiate Finishes',
    color: '#C8A45C',
    description:
      'Technical fest championships, coding speed bowls, algorithmic showdowns, and project innovation expos.',
    certificates: [
      {
        id: 'univ-expo',
        title: 'Brain VS Brawn',
        issuer: 'RIMT University • Pragyaan 2026',
        date: 'Feb 2026',
        credentialId: 'RIMT-PRAGYAAN-2026-2ND',
        credentialUrl: 'https://rimt.ac.in/',
        type: '2nd Position',
        image: '/cert_pics/WhatsApp Image 2026-12-16 at 8.41.07 PM.jpeg',
        description:
          'Secured 2nd Position (Runner Up Trophy & Certificate of Merit) in Brain VS Brawn at Pragyaan 2026 National Science Day, RIMT University.',
        skills: ['Python', 'Data Structures', 'Algorithms', 'Optimization']
      },
      {
        id: 'univ-dsa-bowl',
        title: 'Code Quest',
        issuer: 'RIMT University • Pragyaan 2026',
        date: 'Feb 2026',
        credentialId: 'RIMT-PRAGYAAN-2026-3RD',
        credentialUrl: 'https://rimt.ac.in/',
        type: '3rd Position',
        image: '/cert_pics/WhatsApp Image 2026-12-16 at 8.41.06 PM.jpeg',
        description:
          'Secured 3rd Position (Trophy & Certificate of Merit) in Code Quest at Pragyaan 2026, competing in speed graph algorithms, dynamic programming, and logic challenges.',
        skills: ['Dynamic Programming', 'Graph Theory', 'Time Complexity']
      },
      {
        id: 'univ-coding-champ',
        title: 'Codathon - 1st Position',
        issuer: 'RIMT University | Department of CSE',
        date: '2026',
        credentialId: 'RIMT-CSE-CHAMP-2026',
        credentialUrl: 'https://rimt.ac.in/',
        type: '1st Position',
        description:
          'Clinched 1st place in university-wide annual coding contest featuring rigorous algorithmic problem solving and time-constrained competitive programming.',
        skills: ['Python', 'Data Structures', 'Algorithms', 'Optimization']
      },
      {
        id: 'univ-academic',
        title: 'Academic Excellence in Computer Science',
        issuer: 'Dean of Engineering, RIMT',
        date: '2023',
        credentialId: 'RIMT-DEAN-HONORS-2023',
        credentialUrl: 'https://rimt.ac.in/',
        type: "Dean's Honor Roll",
        description:
          'Awarded for outstanding academic consistency, active technical mentorship, and high GPA in B.Tech CSE core courses.',
        skills: ['Computer Science Fundamentals', 'DBMS', 'Operating Systems']
      }
    ]
  },
  {
    id: 'geeksforgeeks',
    title: 'GeeksforGeeks & Coding Platforms',
    badge: 'DSA & Competitive',
    icon: Code2,
    highlight: 'Institute Rank #1',
    color: '#34D399',
    description:
      'Extensive algorithmic practice, data structure mastery, and multi-month continuous problem solving streaks.',
    certificates: [
      {
        id: 'gfg-rank1',
        title: 'JavaScript Programming Course',
        issuer: 'GeeksforGeeks',
        date: '2026',
        credentialId: 'GFG-JS-CDDBD304',
        credentialUrl: 'https://media.geeksforgeeks.org/courses/certificates/cdbbd30473765854aa5b10af6c105d4.pdf',
        type: 'Course Completion',
        image: '/cert_pics/javascript_gfg.jpg',
        description:
          'Completed the self-paced JavaScript Programming Course on GeeksforGeeks covering ES6+, asynchronous patterns, DOM engineering, and problem solving.',
        skills: ['JavaScript', 'ES6+', 'Async Programming', 'Problem Solving']
      },
      {
        id: 'gfg-python',
        title: 'Python Programming Course',
        issuer: 'GeeksforGeeks',
        date: '2026',
        credentialId: '1abd8cada2c5a1d600809c25d4a61f18',
        credentialUrl: 'https://media.geeksforgeeks.org/courses/certificates/1abd8cada2c5a1d600809c25d4a61f18.pdf',
        type: 'Course Completion',
        image: '/cert_pics/python-programming.jpeg',
        description:
          'Completed the self-paced Python Programming Course on GeeksforGeeks covering Python fundamentals, OOP, modules, and algorithmic problem solving.',
        skills: ['Python', 'OOP', 'Data Structures', 'Scripting']
      },
      {
        id: 'gfg-sql',
        title: 'SQL Mastery for Data Science',
        issuer: 'GeeksforGeeks',
        date: '2026',
        credentialId: 'a863c7627adf61ed1950b1f35804aa6f',
        credentialUrl: 'https://media.geeksforgeeks.org/courses/certificates/a863c7627adf61ed1950b1f35804aa6f.pdf',
        type: 'Course Completion',
        image: '/cert_pics/sql_mastery.jpg',
        description:
          'Completed SQL Mastery for Data Science: Unlocking Data Insights, focusing on joins, subqueries, aggregations, and analytical data workflows.',
        skills: ['SQL', 'Data Science', 'Relational Databases', 'Query Optimization']
      },
      {
        id: 'gfg-soft-skills',
        title: 'Soft Skills & Professional Training',
        issuer: 'GeeksforGeeks',
        date: '2026',
        credentialId: '8a9983146b1a4c911992bee4655814cb',
        credentialUrl: 'https://media.geeksforgeeks.org/courses/certificates/8a9983146b1a4c911992bee4655814cb.pdf',
        type: 'Course Completion',
        image: '/cert_pics/soft_skills.jpeg',
        description:
          'Completed the Soft Skills Course Online - Complete Professional Development Training covering executive communication, leadership, and team collaboration.',
        skills: ['Communication', 'Leadership', 'Collaboration', 'Professionalism']
      },
      {
        id: 'gfg-160',
        title: 'React.js Mastery',
        issuer: 'GeeksforGeeks',
        date: '2025',
        credentialId: 'GFG-REACT-MASTER',
        credentialUrl: 'https://www.geeksforgeeks.org/',
        type: 'Master Certification',
        description:
          'Learned core React concepts including components, props, state, hooks, and routing, completing the full official curriculum.',
        skills: ['Components & Props', 'State Management', 'Hooks', 'React Router']
      },
      {
        id: 'gfg-nodejs',
        title: 'Node.js Mastery',
        issuer: 'GeeksforGeeks',
        date: '2025',
        credentialId: 'GFG-NODE-MASTER',
        credentialUrl: 'https://www.geeksforgeeks.org/',
        type: 'Master Certification',
        description:
          'Learned core Node.js concepts.',
        skills: ['Node.js', 'Express.js', 'MongoDB', 'APIs']
      },
      {
        id: 'lc-streak',
        title: 'Data Structures and Algorithms Mastery',
        issuer: 'GeeksforGeeks',
        date: '2026',
        credentialId: 'GFG-DSA-50D-GOLD',
        credentialUrl: 'https://www.geeksforgeeks.org/',
        type: 'Consistent Solver',
        description:
          'Consistently tackled Medium/Hard algorithmic challenges, optimizing time and space complexity across high-frequency interview questions.',
        skills: ['Arrays', 'Hashmaps', 'Sorting', 'Binary Search', 'Sliding Window', 'Two Pointers']
      },
      {
        id: 'hr-gold',
        title: 'DSA Project Based Learning',
        issuer: 'GeeksforGeeks',
        date: '2026',
        credentialId: 'GFG-PBL-2026',
        credentialUrl: 'https://www.geeksforgeeks.org/',
        type: '5-Star Gold Badge',
        description:
          'Applied core problem solving and algorithm analysis in project-based DSA workflows on GeeksforGeeks.',
        skills: ['Backtracking', 'Trie', 'Greedy Algorithms', 'Graph']
      }
    ]
  },
  {
    id: 'cloud-web',
    title: 'Extra Certifications',
    badge: 'Architecture & Platforms',
    icon: Cloud,
    highlight: 'Production Standards',
    color: '#C8A45C',
    description:
      'Enterprise web architecture, database systems, engineering workshops, and national technical competitions.',
    certificates: [
      {
        id: 'mongodb-overview',
        title: 'MongoDB Overview: Core Concepts & Architecture',
        issuer: 'MongoDB',
        date: 'Jun 2026',
        credentialId: '3c4bec00-602c-4f05-92ee-0005db39d28d',
        credentialUrl: 'https://www.credly.com/badges/3c4bec00-602c-4f05-92ee-0005db39d28d',
        type: 'Verified Skill',
        image: '/cert_pics/mongo_db.jpeg',
        description:
          'Proof of completion issued by MongoDB for mastering core NoSQL document concepts, schema architecture, indexing, and data modeling.',
        skills: ['MongoDB', 'NoSQL Architecture', 'Document Modeling', 'Indexing']
      },
      {
        id: 'meta-frontend',
        title: 'Career Guidance on GATE Session',
        issuer: 'GeeksforGeeks Campus Body',
        date: '2025',
        credentialId: 'GATE-CAREER-GUIDANCE-2025',
        credentialUrl: 'https://www.geeksforgeeks.org/',
        type: 'Workshop',
        image: '/cert_pics/gate_y.jpeg',
        description:
          'Participated in the Career Guidance on GATE Session hosted by the GeeksforGeeks Campus Body for structured GATE CSE preparation.',
        skills: ['GATE CSE', 'Core CS Fundamentals', 'Exam Strategy']
      },
      {
        id: 'postman-expert',
        title: "QuizOff 2026: India's Biggest AI Quiz",
        issuer: 'Unstop * CampusCrew',
        date: 'Jul 2026',
        credentialId: 'QUIZOFF-2026-1092',
        credentialUrl: 'https://unstop.com/',
        type: 'Quiz Participation',
        image: '/cert_pics/cc_quiz.jpeg',
        description:
          'Participated in QuizOff 2026 organized by Unstop and CampusCrew, testing applied knowledge across modern AI and computing trends.',
        skills: ['Artificial Intelligence', 'CS Trends', 'Analytical Speed']
      },
      {
        id: 'cloud-aws',
        title: 'QuizVerse 2026',
        issuer: 'Unstop * TechVerse Solutions',
        date: '2026',
        credentialId: 'QUIZVERSE-2026-1092',
        credentialUrl: 'https://unstop.com/',
        type: 'Quiz Participation',
        description:
          'Competed in a quiz on the latest updates in Computer Science and Information Technology among lakhs of students.',
        skills: ['Technology Trends', 'Cloud Architecture', 'Innovation']
      },
      {
        id: 'fcc-fullstack',
        title: 'Fund My Crazy Grand Ideation Night',
        issuer: 'Google * CampusCrew',
        date: '2026',
        credentialId: 'GMN-IDEATION-2026',
        credentialUrl: 'https://www.freecodecamp.org',
        type: 'Google Gemini Pitch',
        description:
          'Participated in the ideation night, presenting product architecture and AI workflows to the judges of Google Gemini.',
        skills: ['Google Gemini AI', 'Problem Solving', 'Presentation Skills']
      }
    ]
  },
  {
    id: 'ai-ml',
    title: 'Claude & AI',
    badge: 'Next-Gen Intelligence',
    icon: Brain,
    highlight: 'Applied AI & Models',
    color: '#A78BFA',
    description:
      'Neural networks, Anthropic Claude fluency, multi-agent subagent orchestration, and prompt engineering.',
    certificates: [
      {
        id: 'kaggle-champ',
        title: 'AI Fluency for Students',
        issuer: 'Anthropic',
        date: 'May 2026',
        credentialId: 'ANTHROPIC-AI-STU-2026',
        credentialUrl: 'https://www.anthropic.com/',
        type: 'Course Completion',
        image: '/cert_pics/AiStudent.jpg',
        description:
          'Completed Anthropic AI Fluency for Students (in collaboration with UCC, Ringling College, HEA, and National Forum) covering responsible and effective AI usage.',
        skills: ['Claude AI', 'AI Fluency', 'Critical Evaluation']
      },
      {
        id: 'google-genai',
        title: 'Introduction to Subagents',
        issuer: 'Anthropic',
        date: '2026',
        credentialId: 'ANTHROPIC-SUBAGENTS-2026',
        credentialUrl: 'https://www.anthropic.com/',
        type: 'Skill Certificate',
        image: '/cert_pics/Intro_subagents.jpg',
        description:
          'Completed Anthropic Introduction to Subagents, learning multi-agent task delegation, context isolation, and specialized agent orchestration.',
        skills: ['Subagents', 'Agentic Workflows', 'Claude AI']
      },
      {
        id: 'dl-ai-ml',
        title: 'AI Fluency: Framework and Foundations',
        issuer: 'Anthropic / Claude',
        date: '2025',
        credentialId: 'DLAI-ML-STANFORD-9210',
        credentialUrl: 'https://www.anthropic.com/',
        type: 'Specialization Honor',
        description:
          'Learned core AI frameworks and foundations for building dependable LLM-powered software.',
        skills: ['Claude AI', 'Foundations', 'Frameworks']
      },
      {
        id: 'ai-prompt-eng',
        title: 'Prompt Engineering for Developers',
        issuer: 'DeepLearning.AI / OpenAI Partner Track',
        date: '2023',
        credentialId: 'DLAI-PROMPT-DEV-2023',
        credentialUrl: 'https://www.deeplearning.ai/',
        type: 'Professional Credential',
        description:
          'Advanced techniques in chain-of-thought prompting, function calling, system prompt architecture, and embedding-based retrieval.',
        skills: ['Prompt Engineering', 'OpenAI APIs', 'Vector Embeddings', 'AI UX']
      }
    ]
  }
];

// Circular wrapped offset in [-2, -1, 0, 1, 2]
const getRelativeOffset = (index, activeIndex, total) => {
  let diff = index - activeIndex;
  const half = Math.floor(total / 2);
  if (diff > half) diff -= total;
  if (diff < -half) diff += total;
  return diff;
};

// Detailed Holographic Certificate Verification Modal
const CertificateModal = ({ certificate, category, onClose }) => {
  const [copiedId, setCopiedId] = useState(false);

  useEffect(() => {
    document.body.style.overflow = 'hidden';
    const handleKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => {
      document.body.style.overflow = '';
      window.removeEventListener('keydown', handleKeyDown);
    };
  }, [onClose]);

  if (!certificate) return null;

  const handleCopy = () => {
    navigator.clipboard.writeText(certificate.credentialId);
    setCopiedId(true);
    setTimeout(() => setCopiedId(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-[999] flex items-center justify-center p-4 sm:p-6 bg-black/85 backdrop-blur-md"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
    >
      <motion.div
        initial={{ opacity: 0, scale: 0.94, y: 16 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.94, y: 16 }}
        transition={{ type: 'spring', damping: 28, stiffness: 360 }}
        className="relative w-full max-w-2xl max-h-[88dvh] overflow-y-auto card-glass rounded-2xl border border-[rgba(200,164,92,0.35)] p-4 sm:p-8 shadow-2xl shadow-black/80"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="absolute top-0 left-0 right-0 h-[3px]"
          style={{
            background: `linear-gradient(90deg, transparent, ${category?.color || '#C8A45C'}, transparent)`
          }}
        />

        <button
          type="button"
          onClick={onClose}
          aria-label="Close modal"
          className="absolute top-5 right-5 z-10 w-9 h-9 rounded-full border border-[rgba(242,244,248,0.12)] flex items-center justify-center text-[#A7AFBA] hover:text-[#F2F4F8] hover:border-[#C8A45C] transition-colors bg-[rgba(11,12,15,0.6)]"
        >
          <X size={18} />
        </button>

        <div className="flex flex-wrap items-center gap-3 mb-4 pr-10">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-mono tracking-wider bg-[rgba(200,164,92,0.15)] text-[#C8A45C] border border-[#C8A45C]/30">
            <ShieldCheck size={14} />
            {certificate.type}
          </span>
          <span className="inline-flex items-center gap-1.5 text-xs font-mono text-[#A7AFBA]">
            <Calendar size={13} className="text-[#C8A45C]" />
            Issued {certificate.date}
          </span>
        </div>

        <h3 className="text-2xl sm:text-3xl font-bold text-[#F2F4F8] leading-tight">
          {certificate.title}
        </h3>
        <div className="flex items-center gap-2 mt-2 text-sm text-[#C8A45C] font-mono">
          <Building size={15} />
          <span>{certificate.issuer}</span>
        </div>

        {certificate.image && (
          <div className="mt-5 w-full rounded-xl overflow-hidden border border-[rgba(200,164,92,0.3)] bg-[#090A0D]">
            <img
              src={certificate.image}
              alt={`${certificate.title} certificate`}
              className="w-full h-auto block"
            />
          </div>
        )}

        <p className="mt-5 text-[#A7AFBA] text-sm sm:text-base leading-relaxed">
          {certificate.description}
        </p>

        <div className="mt-6">
          <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-[#A7AFBA] mb-2.5">
            Validated Competencies
          </p>
          <div className="flex flex-wrap gap-2">
            {certificate.skills.map((skill, idx) => (
              <span key={idx} className="tag">
                {skill}
              </span>
            ))}
          </div>
        </div>

        <div className="mt-8 pt-5 border-t border-[rgba(242,244,248,0.1)] flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <button
            type="button"
            onClick={handleCopy}
            className="text-left group/id"
            title="Copy Credential ID"
          >
            <p className="font-mono text-[10px] uppercase tracking-widest text-[#A7AFBA]">
              Credential Verification ID (Click to Copy)
            </p>
            <p className="font-mono text-xs text-[#F2F4F8] mt-0.5 inline-flex items-center gap-1.5 group-hover/id:text-[#C8A45C] transition-colors">
              {copiedId ? (
                <>
                  <Check size={13} className="text-emerald-400" />
                  <span className="text-emerald-400">Copied!</span>
                </>
              ) : (
                <>
                  <CheckCircle2 size={13} className="text-emerald-400" />
                  <span>{certificate.credentialId}</span>
                  <Copy size={12} className="opacity-60" />
                </>
              )}
            </p>
          </button>

          {certificate.credentialUrl && (
            <a
              href={certificate.credentialUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="btn-primary inline-flex items-center justify-center gap-2 text-xs font-mono tracking-wider"
            >
              <span>Verify Credential</span>
              <ExternalLink size={14} />
            </a>
          )}
        </div>
      </motion.div>
    </div>
  );
};

export const CertificationsSection = ({ sectionRef }) => {
  const categories = CERTIFICATION_CATEGORIES;
  const total = categories.length;

  const [activeIndex, setActiveIndex] = useState(0);
  const [selectedCert, setSelectedCert] = useState(null);
  const [selectedCategory, setSelectedCategory] = useState(null);
  const [isMobile, setIsMobile] = useState(false);
  const [galleryOpen, setGalleryOpen] = useState(false);

  useEffect(() => {
    const checkMobile = () => setIsMobile(window.innerWidth < 768);
    checkMobile();
    window.addEventListener('resize', checkMobile);
    return () => window.removeEventListener('resize', checkMobile);
  }, []);

  const handleNext = useCallback(() => {
    setActiveIndex((prev) => (prev + 1) % total);
  }, [total]);

  const handlePrev = useCallback(() => {
    setActiveIndex((prev) => (prev - 1 + total) % total);
  }, [total]);

  const handleOpenModal = (cert, category) => {
    setSelectedCert(cert);
    setSelectedCategory(category);
  };

  const handleCloseModal = () => {
    setSelectedCert(null);
    setSelectedCategory(null);
  };

  // Voice AI Global Event Handlers for Full Voice Control
  useEffect(() => {
    const handleVoiceOpenCert = (e) => {
      const rawQuery = (e.detail?.query || '').toLowerCase().trim();
      const shouldVerify = e.detail?.verify || false;
      const indexReq = e.detail?.index;

      if (sectionRef && sectionRef.current) {
        sectionRef.current.scrollIntoView({ behavior: 'smooth', block: 'start' });
      }

      // 1. If explicit certificate index was requested (e.g., 0 for first, 1 for second)
      if (typeof indexReq === 'number' && indexReq >= 0) {
        const currentCat = categories[activeIndex] || categories[0];
        const cert = currentCat.certificates[indexReq] || currentCat.certificates[0];
        if (cert) {
          setSelectedCert(cert);
          setSelectedCategory(currentCat);
          if (shouldVerify && cert.credentialUrl) {
            setTimeout(() => window.open(cert.credentialUrl, '_blank', 'noopener,noreferrer'), 600);
          }
          return;
        }
      }

      if (!rawQuery) {
        // Default: open first certificate of current active deck
        const currentCat = categories[activeIndex] || categories[0];
        const cert = currentCat.certificates[0];
        if (cert) {
          setSelectedCert(cert);
          setSelectedCategory(currentCat);
        }
        return;
      }

      // 2. Check for ordinal keywords: "first", "1", "1st", "second", "2", etc.
      const currentCat = categories[activeIndex] || categories[0];
      if (['first', '1', '1st', 'one', 'this', 'specific', 'cert', 'certificate'].includes(rawQuery)) {
        const cert = currentCat.certificates[0] || categories[0].certificates[0];
        if (cert) {
          setSelectedCert(cert);
          setSelectedCategory(currentCat);
          if (shouldVerify && cert.credentialUrl) {
            setTimeout(() => window.open(cert.credentialUrl, '_blank', 'noopener,noreferrer'), 600);
          }
          return;
        }
      } else if (['second', '2', '2nd', 'two'].includes(rawQuery)) {
        const cert = currentCat.certificates[1] || currentCat.certificates[0];
        if (cert) {
          setSelectedCert(cert);
          setSelectedCategory(currentCat);
          if (shouldVerify && cert.credentialUrl) {
            setTimeout(() => window.open(cert.credentialUrl, '_blank', 'noopener,noreferrer'), 600);
          }
          return;
        }
      } else if (['third', '3', '3rd', 'three'].includes(rawQuery)) {
        const cert = currentCat.certificates[2] || currentCat.certificates[0];
        if (cert) {
          setSelectedCert(cert);
          setSelectedCategory(currentCat);
          if (shouldVerify && cert.credentialUrl) {
            setTimeout(() => window.open(cert.credentialUrl, '_blank', 'noopener,noreferrer'), 600);
          }
          return;
        }
      } else if (['fourth', '4', '4th', 'four', 'last'].includes(rawQuery)) {
        const cert = currentCat.certificates[3] || currentCat.certificates[currentCat.certificates.length - 1];
        if (cert) {
          setSelectedCert(cert);
          setSelectedCategory(currentCat);
          if (shouldVerify && cert.credentialUrl) {
            setTimeout(() => window.open(cert.credentialUrl, '_blank', 'noopener,noreferrer'), 600);
          }
          return;
        }
      }

      // 3. Search across all categories and certificates using tokenized keyword matching
      const tokens = rawQuery.split(/\s+/).filter(t => t.length > 2);

      for (let catIdx = 0; catIdx < categories.length; catIdx++) {
        const cat = categories[catIdx];
        const cert = cat.certificates.find((c) => {
          const t = c.title.toLowerCase();
          const id = c.id.toLowerCase();
          const issuer = (c.issuer || '').toLowerCase();
          const cred = (c.credentialId || '').toLowerCase();
          const haystack = `${t} ${id} ${issuer} ${cred}`;

          // Direct inclusion
          if (haystack.includes(rawQuery) || rawQuery.includes(t) || rawQuery.includes(id)) {
            return true;
          }

          // Token overlap check
          if (tokens.length > 0 && tokens.some(tok => haystack.includes(tok))) {
            return true;
          }

          return false;
        });

        if (cert) {
          setActiveIndex(catIdx);
          setSelectedCert(cert);
          setSelectedCategory(cat);
          if (shouldVerify && cert.credentialUrl) {
            setTimeout(() => {
              window.open(cert.credentialUrl, '_blank', 'noopener,noreferrer');
            }, 600);
          }
          return;
        }
      }

      // 4. Fallback if no exact cert matched: open first cert in category
      if (currentCat && currentCat.certificates[0]) {
        setSelectedCert(currentCat.certificates[0]);
        setSelectedCategory(currentCat);
      }
    };

    const handleVoiceVerify = () => {
      if (selectedCert && selectedCert.credentialUrl) {
        window.open(selectedCert.credentialUrl, '_blank', 'noopener,noreferrer');
      }
    };

    const handleVoiceClose = () => {
      setSelectedCert(null);
      setSelectedCategory(null);
    };

    const handleVoiceCopy = () => {
      if (selectedCert) {
        navigator.clipboard.writeText(selectedCert.credentialId);
      }
    };

    window.addEventListener('voice-open-certificate', handleVoiceOpenCert);
    window.addEventListener('voice-verify-certificate', handleVoiceVerify);
    window.addEventListener('voice-close-certificate', handleVoiceClose);
    window.addEventListener('voice-copy-credential', handleVoiceCopy);

    return () => {
      window.removeEventListener('voice-open-certificate', handleVoiceOpenCert);
      window.removeEventListener('voice-verify-certificate', handleVoiceVerify);
      window.removeEventListener('voice-close-certificate', handleVoiceClose);
      window.removeEventListener('voice-copy-credential', handleVoiceCopy);
    };
  }, [categories, selectedCert, sectionRef]);

  const activeCategory = categories[activeIndex];

  return (
    <section
      ref={sectionRef}
      id="certifications"
      className="relative w-full min-h-screen flex flex-col justify-center py-12 sm:py-16 px-5 sm:px-[5vw] z-[45] bg-[#0B0C0F] overflow-x-clip"
    >
      {/* Dynamic Ambient Glow Matching Active Card */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[72vw] h-[65vh] rounded-full blur-[160px] opacity-15 transition-colors duration-700"
        style={{ backgroundColor: activeCategory.color || '#C8A45C' }}
      />

      <div className="relative z-10 w-full max-w-[1440px] mx-auto flex flex-col items-center min-w-0">
        {/* Compact Top Bar so the Carousel Covers Most of the Page */}
        <div className="w-full flex flex-col md:flex-row md:items-end justify-between gap-4 mb-6 sm:mb-8">
          <AnimatedHeading
            eyebrow={
              <>
                <Sparkles size={14} className="text-[#C8A45C]" />
                Honors, Competitions &amp; Verified Credentials
              </>
            }
            title="Validated Proof *Of Execution.*"
          />

          <div className="flex items-center gap-3 self-start md:self-auto">
            <span className="font-mono text-[11px] text-[#A7AFBA] hidden sm:inline">
              Drag card or click peeking decks
            </span>
            <span className="px-3 py-1.5 rounded-xl border border-[rgba(242,244,248,0.12)] bg-[rgba(20,23,28,0.7)] font-mono text-xs text-[#F2F4F8]">
              <span className="text-[#C8A45C] font-bold">0{activeIndex + 1}</span>
              <span className="text-[#A7AFBA]/50"> / </span>
              <span>0{total}</span>
            </span>
          </div>
        </div>

        {/* Full-Coverage Fanned 3D Stacked Card-Deck Carousel Stage */}
        <motion.div
          initial={{ opacity: 0, y: 32 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: false, amount: 0.15 }}
          transition={{ duration: 0.75, ease: [0.22, 1, 0.36, 1] }}
          className="relative w-full h-[490px] sm:h-[600px] lg:h-[640px] flex items-center justify-center select-none"
        >
          {/* Left Navigation Arrow */}
          <button
            type="button"
            onClick={handlePrev}
            aria-label="Previous credential category"
            className="hidden sm:flex absolute left-0 lg:left-4 z-40 w-12 h-12 rounded-2xl border border-[rgba(242,244,248,0.14)] bg-[rgba(20,23,28,0.85)] backdrop-blur-xl items-center justify-center text-[#A7AFBA] hover:text-[#C8A45C] hover:border-[#C8A45C]/60 shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <ChevronLeft size={22} />
          </button>

          {/* Right Navigation Arrow */}
          <button
            type="button"
            onClick={handleNext}
            aria-label="Next credential category"
            className="hidden sm:flex absolute right-0 lg:right-4 z-40 w-12 h-12 rounded-2xl border border-[rgba(242,244,248,0.14)] bg-[rgba(20,23,28,0.85)] backdrop-blur-xl items-center justify-center text-[#A7AFBA] hover:text-[#C8A45C] hover:border-[#C8A45C]/60 shadow-2xl transition-all duration-200 hover:scale-105 active:scale-95"
          >
            <ChevronRight size={22} />
          </button>

          {/* Stacked Fanned Cards */}
          <div className="relative w-full h-full flex items-center justify-center">
            {categories.map((category, index) => {
              const offset = getRelativeOffset(index, activeIndex, total);
              const absOffset = Math.abs(offset);
              const isActive = offset === 0;
              const Icon = category.icon;

              // Fanned deck geometry matching the stacked fan visual
              const xOffset = isMobile ? offset * 14 : offset * 105;
              const yOffset = absOffset * (isMobile ? 6 : 10);
              const rotateDeg = offset * (isMobile ? 2.2 : 5.2);
              const scale = 1 - absOffset * 0.075;
              const zIndex = 30 - absOffset * 10;
              const opacity = isActive ? 1 : absOffset === 1 ? 0.88 : 0.6;

              return (
                <motion.div
                  key={category.id}
                  style={{
                    zIndex,
                    originX: 0.5,
                    originY: 0.85
                  }}
                  initial={false}
                  animate={{
                    x: xOffset,
                    y: yOffset,
                    rotate: rotateDeg,
                    scale,
                    opacity
                  }}
                  transition={{
                    type: 'spring',
                    stiffness: 260,
                    damping: 26,
                    mass: 0.9
                  }}
                  drag={isActive ? 'x' : false}
                  dragConstraints={{ left: 0, right: 0 }}
                  dragElastic={0.22}
                  dragMomentum={false}
                  onDragEnd={(_, info) => {
                    if (info.offset.x < -60 || info.velocity.x < -350) {
                      handleNext();
                    } else if (info.offset.x > 60 || info.velocity.x > 350) {
                      handlePrev();
                    }
                  }}
                  whileDrag={{ scale: 0.985, cursor: 'grabbing' }}
                  onClick={() => {
                    if (!isActive) setActiveIndex(index);
                  }}
                  className={`absolute w-[calc(100vw-2.75rem)] max-w-[420px] sm:max-w-none sm:w-[640px] md:w-[740px] lg:w-[820px] h-[470px] sm:h-[575px] lg:h-[600px] rounded-2xl sm:rounded-3xl border overflow-hidden shadow-[0_32px_95px_rgba(0,0,0,0.82)] transition-colors duration-300 ${isActive
                      ? 'cursor-grab border-[rgba(200,164,92,0.35)] bg-[#13161C]'
                      : 'cursor-pointer border-[rgba(242,244,248,0.14)] bg-[#0F1116]'
                    }`}
                >
                  {/* Top Category Color Glow & Border Line */}
                  <div
                    className="pointer-events-none absolute inset-x-0 top-0 h-44 opacity-25"
                    style={{
                      background: `radial-gradient(ellipse at 50% 0%, ${category.color}, transparent 75%)`
                    }}
                  />
                  <div
                    className="absolute top-0 left-0 right-0 h-[3px]"
                    style={{ backgroundColor: category.color }}
                  />

                  {/* Subtle Veil over Background Peeking Cards */}
                  {!isActive && (
                    <div className="pointer-events-none absolute inset-0 z-30 bg-black/35 backdrop-blur-[1px]" />
                  )}

                  {/* Card Body */}
                  <div className="relative z-10 h-full flex flex-col justify-between p-4 sm:p-8 lg:p-9">
                    {/* Header */}
                    <div>
                      <div className="flex flex-wrap items-start justify-between gap-2 sm:gap-3 mb-2.5 sm:mb-3">
                        <div className="flex items-center gap-2.5 sm:gap-3.5 min-w-0">
                          <div
                            className="w-10 h-10 sm:w-12 sm:h-12 rounded-xl sm:rounded-2xl flex items-center justify-center border shrink-0"
                            style={{
                              backgroundColor: `${category.color}14`,
                              borderColor: `${category.color}40`,
                              color: category.color
                            }}
                          >
                            <Icon size={20} className="sm:w-[22px] sm:h-[22px]" />
                          </div>
                          <div className="min-w-0">
                            <span className="font-mono text-[9px] sm:text-[11px] tracking-[0.14em] sm:tracking-[0.16em] uppercase text-[#A7AFBA] block truncate">
                              {category.badge}
                            </span>
                            <h3 className="text-lg sm:text-2xl lg:text-[28px] font-bold text-[#F2F4F8] leading-tight mt-0.5 truncate">
                              {category.title}
                            </h3>
                          </div>
                        </div>

                        <span className="px-2.5 py-0.5 sm:px-3 sm:py-1 rounded-full text-[10px] sm:text-[11px] font-mono tracking-wider border border-[#C8A45C]/30 bg-[#C8A45C]/10 text-[#C8A45C] whitespace-nowrap shrink-0">
                          {category.certificates.length} Credentials
                        </span>
                      </div>

                      <p className="text-[#A7AFBA] text-xs sm:text-sm leading-relaxed line-clamp-2 max-w-2xl">
                        {category.description}
                      </p>
                    </div>

                    {/* Interactive Credential Rows */}
                    <div className="flex-1 min-h-0 my-4 space-y-2.5 sm:space-y-3 overflow-y-auto pr-1">
                      {category.certificates.map((cert) => (
                        <button
                          key={cert.id}
                          type="button"
                          onClick={(e) => {
                            if (!isActive) return;
                            e.stopPropagation();
                            handleOpenModal(cert, category);
                          }}
                          className="w-full text-left p-2.5 sm:p-3.5 rounded-xl sm:rounded-2xl border border-[rgba(242,244,248,0.08)] bg-[rgba(11,12,15,0.55)] hover:bg-[rgba(200,164,92,0.08)] hover:border-[#C8A45C]/45 transition-all duration-200 flex items-center justify-between group/cert"
                        >
                          <div className="flex items-center gap-2.5 sm:gap-3 min-w-0 pr-2 sm:pr-3">
                            {cert.image ? (
                              <div className="w-14 sm:w-20 aspect-[7/5] rounded-lg overflow-hidden border border-[rgba(200,164,92,0.3)] bg-[#090A0D] shrink-0 group-hover/cert:border-[#C8A45C] transition-colors">
                                <img
                                  src={cert.image}
                                  alt={cert.title}
                                  loading="lazy"
                                  className="w-full h-full object-cover"
                                />
                              </div>
                            ) : (
                              <span
                                className="w-2 h-2 rounded-full shrink-0 group-hover/cert:scale-125 transition-transform"
                                style={{
                                  backgroundColor: category.color || '#C8A45C',
                                  boxShadow: `0 0 8px ${category.color || '#C8A45C'}`
                                }}
                              />
                            )}
                            <div className="min-w-0">
                              <p className="text-xs sm:text-sm lg:text-[15px] font-semibold text-[#F2F4F8] group-hover/cert:text-[#C8A45C] transition-colors truncate">
                                {cert.title}
                              </p>
                              <p className="text-[11px] text-[#A7AFBA] font-mono mt-0.5 truncate">
                                {cert.issuer} • {cert.date}
                              </p>
                            </div>
                          </div>

                          <div className="flex items-center gap-2.5 shrink-0">
                            <span className="text-[10px] font-mono uppercase px-2.5 py-1 rounded-lg bg-[rgba(242,244,248,0.06)] text-[#A7AFBA] group-hover/cert:text-[#C8A45C] group-hover/cert:bg-[#C8A45C]/12 transition-colors hidden sm:inline-block">
                              {cert.type}
                            </span>
                            <ChevronRight
                              size={16}
                              className="text-[#A7AFBA] group-hover/cert:text-[#C8A45C] group-hover/cert:translate-x-0.5 transition-all"
                            />
                          </div>
                        </button>
                      ))}
                    </div>

                    {/* Footer */}
                    <div className="pt-3 sm:pt-4 border-t border-[rgba(242,244,248,0.08)] flex flex-wrap items-center justify-between gap-2 text-[11px] sm:text-xs font-mono text-[#A7AFBA]">
                      <span className="flex items-center gap-1.5" style={{ color: category.color }}>
                        <Sparkles size={13} />
                        {category.highlight}
                      </span>
                      <span className="text-[10px] sm:text-[11px] underline underline-offset-4 text-[#A7AFBA]">
                        Tap any credential to inspect
                      </span>
                    </div>
                  </div>
                </motion.div>
              );
            })}
          </div>
        </motion.div>

        {/* Bottom Track Switcher & Mobile Nav */}
        <div className="mt-6 flex flex-col sm:flex-row items-center justify-center gap-4">
          <div className="flex sm:hidden items-center gap-3">
            <button
              type="button"
              onClick={handlePrev}
              aria-label="Previous card"
              className="w-10 h-10 rounded-xl border border-[rgba(242,244,248,0.14)] bg-[rgba(20,23,28,0.8)] flex items-center justify-center text-[#F2F4F8]"
            >
              <ChevronLeft size={18} />
            </button>
            <span className="font-mono text-xs text-[#A7AFBA]">
              0{activeIndex + 1} / 0{total}
            </span>
            <button
              type="button"
              onClick={handleNext}
              aria-label="Next card"
              className="w-10 h-10 rounded-xl border border-[rgba(242,244,248,0.14)] bg-[rgba(20,23,28,0.8)] flex items-center justify-center text-[#F2F4F8]"
            >
              <ChevronRight size={18} />
            </button>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-2 p-1.5 rounded-2xl border border-[rgba(242,244,248,0.1)] bg-[rgba(20,23,28,0.65)] backdrop-blur-xl">
            {categories.map((cat, idx) => {
              const Icon = cat.icon;
              const isSelected = idx === activeIndex;
              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`relative flex items-center gap-2 px-3.5 py-2 rounded-xl text-xs font-mono transition-colors duration-200 ${isSelected ? 'text-[#0B0C0F] font-bold' : 'text-[#A7AFBA] hover:text-[#F2F4F8]'
                    }`}
                >
                  {isSelected && (
                    <motion.div
                      layoutId="activeCertDeckTab"
                      transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                      className="absolute inset-0 rounded-xl"
                      style={{ backgroundColor: cat.color || '#C8A45C' }}
                    />
                  )}
                  <Icon size={13} className="relative z-10" />
                  <span className="relative z-10 hidden md:inline">{cat.title}</span>
                  <span className="relative z-10 md:hidden">0{idx + 1}</span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Spider Web Trigger Button for Certificate Gallery */}
        <div className="mt-8 flex flex-col items-center">
          <button
            type="button"
            onClick={() => setGalleryOpen((prev) => !prev)}
            aria-expanded={galleryOpen}
            className={`group relative inline-flex items-center gap-3.5 px-5 py-2.5 rounded-full border transition-all duration-300 backdrop-blur-xl shadow-xl ${
              galleryOpen
                ? 'border-[#C8A45C] bg-[rgba(200,164,92,0.16)] text-[#E5C37A] shadow-[0_0_32px_rgba(200,164,92,0.28)]'
                : 'border-[rgba(200,164,92,0.32)] bg-[rgba(20,23,28,0.85)] text-[#F2F4F8] hover:border-[#C8A45C] hover:bg-[rgba(200,164,92,0.12)] hover:shadow-[0_0_28px_rgba(200,164,92,0.22)]'
            }`}
          >
            {/* Crafted Interactive SVG Spider Web Emblem */}
            <span className="relative w-10 h-10 rounded-full border border-[#C8A45C]/40 bg-[#0B0C0F]/90 flex items-center justify-center overflow-hidden shrink-0">
              <svg
                viewBox="0 0 48 48"
                className={`w-8 h-8 text-[#E5C37A] transition-transform duration-700 ${
                  galleryOpen ? 'rotate-45 scale-110' : 'group-hover:rotate-12 group-hover:scale-105'
                }`}
                fill="none"
                stroke="currentColor"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                {/* Radial Spider Web Spokes */}
                <line x1="24" y1="3" x2="24" y2="45" strokeWidth="1" strokeOpacity="0.65" />
                <line x1="3" y1="24" x2="45" y2="24" strokeWidth="1" strokeOpacity="0.65" />
                <line x1="9.15" y1="9.15" x2="38.85" y2="38.85" strokeWidth="1" strokeOpacity="0.65" />
                <line x1="38.85" y1="9.15" x2="9.15" y2="38.85" strokeWidth="1" strokeOpacity="0.65" />
                {/* Concentric Silk Rings (curved inward web arcs) */}
                <polygon
                  points="24,17 28.9,19.1 31,24 28.9,28.9 24,31 19.1,28.9 17,24 19.1,19.1"
                  strokeWidth="1"
                  strokeOpacity="0.8"
                />
                <polygon
                  points="24,11 33.2,14.8 37,24 33.2,33.2 24,37 14.8,33.2 11,24 14.8,14.8"
                  strokeWidth="1.05"
                  strokeOpacity="0.7"
                />
                <polygon
                  points="24,5.5 37.1,10.9 42.5,24 37.1,37.1 24,42.5 10.9,37.1 5.5,24 10.9,10.9"
                  strokeWidth="1"
                  strokeOpacity="0.5"
                />
                {/* Center Spider / Silk Hub */}
                <circle cx="24" cy="24" r="2.2" fill="currentColor" stroke="none" />
              </svg>
            </span>

            <div className="text-left pr-1">
              <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-[#C8A45C] block">
                {galleryOpen ? 'Web Unfolded' : 'Explore Full Archive'}
              </span>
              <span className="text-xs sm:text-sm font-semibold tracking-wide">
                {galleryOpen ? 'Hide Certificate Gallery' : 'Open Certificate Gallery'}
              </span>
            </div>

            <span className="px-2.5 py-0.5 rounded-full bg-[#C8A45C]/15 border border-[#C8A45C]/35 font-mono text-[10px] text-[#E5C37A]">
              {categories.reduce(
                (acc, cat) => acc + cat.certificates.filter((c) => Boolean(c.image)).length,
                0
              )}
            </span>
          </button>
        </div>

        {/* Visual Certificate Archive Grid (Opens when Spider Web button is clicked) */}
        <AnimatePresence initial={false}>
          {galleryOpen && (
            <motion.div
              key="certificate-gallery-panel"
              initial={{ opacity: 0, height: 0, y: 16 }}
              animate={{ opacity: 1, height: 'auto', y: 0 }}
              exit={{ opacity: 0, height: 0, y: 12 }}
              transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
              className="w-full overflow-hidden"
            >
              <div className="w-full pt-8 sm:pt-10">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-5">
                  <div className="flex items-center gap-2.5">
                    <span className="w-2 h-2 rounded-full bg-[#C8A45C]" />
                    <h3 className="font-mono text-xs sm:text-sm uppercase tracking-[0.18em] text-[#E5C37A]">
                      Certificate Gallery
                    </h3>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="font-mono text-[11px] text-[#A7AFBA]">
                      Click any certificate to inspect &amp; verify
                    </span>
                    <button
                      type="button"
                      onClick={() => setGalleryOpen(false)}
                      aria-label="Close certificate gallery"
                      className="w-7 h-7 rounded-full border border-white/15 bg-white/[0.04] flex items-center justify-center text-[#A7AFBA] hover:text-[#C8A45C] hover:border-[#C8A45C]/50 transition-colors"
                    >
                      <X size={14} />
                    </button>
                  </div>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-2.5 sm:gap-3.5">
                  {categories.flatMap((cat, catIdx) =>
                    cat.certificates
                      .filter((cert) => Boolean(cert.image))
                      .map((cert) => (
                        <button
                          key={`gallery-${cert.id}`}
                          type="button"
                          onClick={() => {
                            setActiveIndex(catIdx);
                            handleOpenModal(cert, cat);
                          }}
                          className="group text-left rounded-2xl border border-[rgba(242,244,248,0.1)] bg-[#111419] hover:border-[#C8A45C]/55 hover:bg-[#161A21] transition-all duration-200 overflow-hidden flex flex-col shadow-lg shadow-black/40"
                        >
                          <div className="w-full aspect-[7/5] bg-[#090A0D] overflow-hidden border-b border-[rgba(242,244,248,0.06)]">
                            <img
                              src={cert.image}
                              alt={cert.title}
                              loading="lazy"
                              className="w-full h-full object-cover group-hover:scale-[1.03] transition-transform duration-300"
                            />
                          </div>
                          <div className="p-2.5 sm:p-3">
                            <p className="text-xs font-semibold text-[#F2F4F8] group-hover:text-[#C8A45C] transition-colors truncate">
                              {cert.title}
                            </p>
                            <p className="text-[10px] font-mono text-[#A7AFBA] mt-0.5 truncate">
                              {cert.issuer}
                            </p>
                          </div>
                        </button>
                      ))
                  )}
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      {/* Holographic Verification Modal */}
      <AnimatePresence>
        {selectedCert && (
          <CertificateModal
            certificate={selectedCert}
            category={selectedCategory}
            onClose={handleCloseModal}
          />
        )}
      </AnimatePresence>
    </section>
  );
};

export default CertificationsSection;
