import {motion, type Transition} from 'motion/react';
import type {ReactNode} from 'react';

export const SCACE_EASE: [number, number, number, number] = [0.22, 1, 0.36, 1];

export const SCACE_SPRING: Transition = {
  type: 'spring',
  stiffness: 380,
  damping: 32,
  mass: 0.85,
};

interface RevealBlockProps {
  children: ReactNode;
  className?: string;
  delay?: number;
  immediate?: boolean;
}

export function RevealBlock({children, className, delay = 0, immediate = false}: RevealBlockProps) {
  if (immediate) {
    return (
      <motion.div
        initial={{opacity: 0.96, y: 10}}
        animate={{opacity: 1, y: 0}}
        transition={{duration: 0.32, delay, ease: SCACE_EASE}}
        className={className}
      >
        {children}
      </motion.div>
    );
  }

  return (
    <motion.div
      initial={{opacity: 0, y: 14}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.05}}
      transition={{duration: 0.34, delay, ease: SCACE_EASE}}
      className={className}
    >
      {children}
    </motion.div>
  );
}

interface InteractiveCardProps {
  children: ReactNode;
  className?: string;
  delay?: number;
}

export function InteractiveCard({children, className, delay = 0}: InteractiveCardProps) {
  return (
    <motion.div
      initial={{opacity: 0, y: 12}}
      whileInView={{opacity: 1, y: 0}}
      viewport={{once: true, amount: 0.05}}
      whileHover={{y: -3}}
      transition={{duration: 0.28, delay, ease: SCACE_EASE}}
      className={className}
    >
      {children}
    </motion.div>
  );
}
