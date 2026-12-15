import { useMemo } from 'react';

/**
 * Parses text into word tokens while preserving `*gradient*` highlights.
 */
const tokenizeText = (text = '', gradientWords = []) => {
  if (!text) return [];
  const words = [];
  const tokenRegex = /(\*[^*]+\*|\S+)/g;
  let match;

  while ((match = tokenRegex.exec(text)) !== null) {
    const raw = match[0];
    if (raw.startsWith('*') && raw.endsWith('*')) {
      const inner = raw.slice(1, -1);
      inner.split(/\s+/).forEach((word) => {
        if (word) words.push({ text: word, isGradient: true });
      });
    } else {
      const isGrad = gradientWords.some((gw) =>
        raw.toLowerCase().includes(gw.toLowerCase())
      );
      words.push({ text: raw, isGradient: isGrad });
    }
  }

  return words;
};

const STRETCH_VARIANTS = ['heading-stretch-a', 'heading-stretch-b', 'heading-stretch-c'];

/**
 * ElasticStretchText
 * Pins the top baseline of every letter and smoothly stretches characters
 * vertically (`scaleY`) across staggered phases for an expressive variable-height headline look.
 */
export const ElasticStretchText = ({
  text = '',
  gradientWords = [],
  className = '',
  wordClassName = '',
  align = 'left'
}) => {
  const words = useMemo(() => tokenizeText(text, gradientWords), [text, gradientWords]);

  let runningIndex = 0;

  return (
    <span
      aria-label={text.replace(/\*/g, '')}
      className={`heading-stretch-group inline-flex flex-wrap items-start pb-[0.18em] ${
        align === 'center'
          ? 'justify-center'
          : align === 'right'
          ? 'justify-end'
          : 'justify-start'
      } ${className}`}
    >
      {words.map((wordObj, wordIdx) => {
        const chars = wordObj.text.split('');
        const isLastWord = wordIdx === words.length - 1;

        return (
          <span
            key={`word-${wordIdx}-${wordObj.text}`}
            aria-hidden="true"
            className={`inline-flex items-start whitespace-nowrap ${
              isLastWord ? '' : 'mr-[0.28em]'
            } ${wordClassName}`}
          >
            {chars.map((char, charIdx) => {
              const globalIdx = runningIndex++;
              const variantClass = STRETCH_VARIANTS[globalIdx % STRETCH_VARIANTS.length];
              const negativeDelay = -((globalIdx * 0.42) % 2.9);

              return (
                <span
                  key={`char-${wordIdx}-${charIdx}`}
                  style={{ animationDelay: `${negativeDelay.toFixed(2)}s` }}
                  className={`heading-stretch-char ${variantClass} ${
                    wordObj.isGradient ? 'text-gradient' : ''
                  }`}
                >
                  {char}
                </span>
              );
            })}
          </span>
        );
      })}
    </span>
  );
};

export default ElasticStretchText;
