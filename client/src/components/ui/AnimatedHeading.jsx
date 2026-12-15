import { motion } from 'framer-motion';
import ElasticStretchText from './ElasticStretchText';

/**
 * AnimatedHeading
 * Renders section headings with a smooth fade-in reveal and top-pinned elastic vertical character stretch.
 *
 * Syntax:
 * - Words wrapped in `*...*` (e.g. `*work with.*`) automatically receive `text-gradient`.
 * - Or pass `gradientWords={['work', 'with.']}`.
 */
export const AnimatedHeading = ({
  eyebrow,
  title = '',
  subtitle,
  as = 'h2',
  align = 'left',
  className = '',
  gradientWords = [],
  delay = 0
}) => {
  const plainTitle = title.replace(/\*/g, '');
  const HeadingTag = as;

  const eyebrowVariants = {
    hidden: { opacity: 0, y: 12, filter: 'blur(4px)' },
    visible: {
      opacity: 1,
      y: 0,
      filter: 'blur(0px)',
      transition: {
        duration: 0.6,
        delay,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  const titleVariants = {
    hidden: { opacity: 0, y: 18 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.7,
        delay: delay + (eyebrow ? 0.12 : 0.04),
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  const subtitleVariants = {
    hidden: { opacity: 0, y: 12 },
    visible: {
      opacity: 1,
      y: 0,
      transition: {
        duration: 0.75,
        delay: delay + 0.24,
        ease: [0.16, 1, 0.3, 1]
      }
    }
  };

  const headingSizeClass =
    as === 'h1'
      ? 'text-[clamp(36px,5.2vw,78px)] font-bold uppercase tracking-[0.06em] leading-[1.06]'
      : 'text-[clamp(28px,3.6vw,48px)] font-bold uppercase tracking-[0.05em] leading-[1.12]';

  const alignClass =
    align === 'center'
      ? 'items-center text-center'
      : align === 'right'
      ? 'items-end text-right'
      : 'items-start text-left';

  return (
    <div className={`flex flex-col ${alignClass} ${className}`}>
      {/* 1. Eyebrow badge / category label */}
      {eyebrow && (
        <motion.div
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={eyebrowVariants}
          className="mb-3"
        >
          {typeof eyebrow === 'string' ? (
            <span className="font-mono text-xs tracking-[0.18em] text-[#C8A45C] uppercase">
              {eyebrow}
            </span>
          ) : (
            <span className="font-mono text-xs tracking-[0.18em] text-[#C8A45C] uppercase inline-flex items-center gap-2">
              {eyebrow}
            </span>
          )}
        </motion.div>
      )}

      {/* 2. Main Title (elastic vertical stretch typography) */}
      <HeadingTag
        aria-label={plainTitle}
        className={`${headingSizeClass} text-[#F2F4F8]`}
      >
        <motion.span
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={titleVariants}
          className="inline-block"
        >
          <ElasticStretchText
            text={title}
            gradientWords={gradientWords}
            align={align}
          />
        </motion.span>
      </HeadingTag>

      {/* 3. Subtitle / Description */}
      {subtitle && (
        <motion.p
          initial="hidden"
          whileInView="visible"
          viewport={{ once: false, amount: 0.2 }}
          variants={subtitleVariants}
          className="text-[#A7AFBA] text-sm md:text-base mt-4 leading-relaxed font-light"
        >
          {subtitle}
        </motion.p>
      )}
    </div>
  );
};

export default AnimatedHeading;
