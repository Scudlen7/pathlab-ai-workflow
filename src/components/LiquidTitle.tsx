import { useState } from 'react';
import { motion } from 'motion/react';

const BRAND_LETTERS = ['P', 'a', 't', 'h', 'L', 'a', 'b'] as const;

export function LiquidTitle() {
  const [hoveredIndex, setHoveredIndex] = useState<number | null>(null);

  return (
    <div
      className="inline-flex items-baseline select-none cursor-default"
      onMouseLeave={() => setHoveredIndex(null)}
      aria-label="PathLab"
    >
      {BRAND_LETTERS.map((char, idx) => {
        const dist = hoveredIndex === null ? 99 : Math.abs(hoveredIndex - idx);
        const scaleY = dist === 0 ? 1.18 : dist === 1 ? 1.09 : dist === 2 ? 1.03 : 1;
        const scaleX = dist === 0 ? 1.08 : dist === 1 ? 1.03 : 1;
        const y = dist === 0 ? -3 : dist === 1 ? -1.5 : 0;

        return (
          <motion.span
            key={idx}
            onMouseEnter={() => setHoveredIndex(idx)}
            animate={{ scaleY, scaleX, y }}
            transition={{ type: 'spring', stiffness: 420, damping: 22, mass: 0.7 }}
            className={
              idx >= 4
                ? 'inline-block text-xl font-bold tracking-tight text-sky-600 dark:text-sky-400 origin-bottom'
                : 'inline-block text-xl font-bold tracking-tight text-[var(--ink-primary)] origin-bottom'
            }
          >
            {char}
          </motion.span>
        );
      })}
    </div>
  );
}
