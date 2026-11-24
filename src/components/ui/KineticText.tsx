import React from 'react';
import { motion } from 'motion/react';
import { useReducedMotion } from '../../hooks/useReducedMotion';

export type KineticMode = 'restraint' | 'weight' | 'glide' | 'precision';

interface KineticTextProps {
  text: string;
  mode?: KineticMode;
  as?: 'h1' | 'h2' | 'h3' | 'p' | 'span';
  className?: string;
  delay?: number;
  scrollKey?: string | number;
  dataTestId?: string;
  scrollControlled?: boolean;
}

const STUDIO_EASE: [number, number, number, number] = [0.16, 1, 0.3, 1];
const WEIGHT_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

/**
 * Meaning-driven kinetic word typography:
 * - restraint: silence/poetic lines emerge softly from slight blur with letter-spacing contraction.
 * - weight: flagship power headlines settle vertically with heavy architectural presence.
 * - glide: world transitions sweep horizontally with directional spatial momentum.
 * - precision: Sound Plaza & Studio technical headings slice crisply from bottom masks.
 */
export const KineticText: React.FC<KineticTextProps> = ({
  text,
  mode = 'precision',
  as = 'span',
  className = '',
  delay = 0,
  scrollKey,
  dataTestId,
  scrollControlled = false,
}) => {
  const reduced = useReducedMotion();
  const words = text.split(' ');
  const Tag = as;

  if (reduced || scrollControlled) {
    return (
      <Tag
        data-testid={dataTestId}
        data-kinetic={scrollControlled ? mode : undefined}
        className={className}
      >
        {words.map((word, idx) => (
          <span
            key={`${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.06em] -mb-[0.06em]"
          >
            <span
              data-kinetic-word={scrollControlled ? mode : undefined}
              className="inline-block will-change-transform"
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </span>
          </span>
        ))}
      </Tag>
    );
  }

  return (
    <Tag data-testid={dataTestId} className={className}>
      {words.map((word, idx) => {
        const wordDelay =
          delay +
          idx *
            (mode === 'restraint'
              ? 0.085
              : mode === 'weight'
              ? 0.065
              : mode === 'glide'
              ? 0.045
              : 0.04);

        const initial =
          mode === 'restraint'
            ? { opacity: 0, y: 14, filter: 'blur(6px)', letterSpacing: '0.06em' }
            : mode === 'weight'
            ? { opacity: 0, y: '108%' }
            : mode === 'glide'
            ? { opacity: 0, x: 22 }
            : { opacity: 0, y: '95%' };

        const animate =
          mode === 'restraint'
            ? { opacity: 1, y: 0, filter: 'blur(0px)', letterSpacing: '0em' }
            : mode === 'weight'
            ? { opacity: 1, y: '0%' }
            : mode === 'glide'
            ? { opacity: 1, x: 0 }
            : { opacity: 1, y: '0%' };

        const duration =
          mode === 'restraint'
            ? 0.85
            : mode === 'weight'
            ? 0.65
            : mode === 'glide'
            ? 0.45
            : 0.42;

        return (
          <span
            key={`${scrollKey ?? 'k'}-${word}-${idx}`}
            className="inline-block overflow-hidden align-bottom pb-[0.08em] -mb-[0.08em]"
          >
            <motion.span
              initial={initial}
              animate={animate}
              transition={{
                duration,
                delay: wordDelay,
                ease: mode === 'weight' ? WEIGHT_EASE : STUDIO_EASE,
              }}
              className="inline-block will-change-transform"
            >
              {word}
              {idx < words.length - 1 ? '\u00A0' : ''}
            </motion.span>
          </span>
        );
      })}
    </Tag>
  );
};
