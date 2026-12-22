'use client';

// Motion Primitives registry (MIT). See LICENSE.
import {
  AnimatePresence,
  Transition,
  Variant,
  motion,
  useReducedMotion,
  MotionProps,
} from 'motion/react';
import { motionTokens } from '@/lib/motion';
import { cn } from '@/lib/utils';

export type TransitionPanelProps = {
  children: React.ReactNode[];
  className?: string;
  transition?: Transition;
  activeIndex: number;
  variants?: { enter: Variant; center: Variant; exit: Variant };
} & MotionProps;

export function TransitionPanel({
  children,
  className,
  transition,
  variants,
  activeIndex,
  ...motionProps
}: TransitionPanelProps) {
  const reduced = useReducedMotion();
  const instant =
    reduced ||
    (!!transition && 'duration' in transition && transition.duration === 0);
  const enterTransition: Transition = instant
    ? { duration: 0 }
    : { duration: 0.15, ease: motionTokens.ease };
  const exitTransition: Transition = instant
    ? { duration: 0 }
    : { duration: 0.11, ease: motionTokens.exitEase };

  const resolvedVariants = variants
    ? {
        enter: variants.enter,
        center:
          typeof variants.center === 'object' && variants.center !== null
            ? { ...variants.center, transition: enterTransition }
            : variants.center,
        exit:
          typeof variants.exit === 'object' && variants.exit !== null
            ? { ...variants.exit, transition: exitTransition }
            : variants.exit,
      }
    : undefined;

  return (
    <div className={cn('relative', className)}>
      <AnimatePresence
        initial={false}
        mode='wait'
        custom={motionProps.custom}
      >
        <motion.div
          key={activeIndex}
          variants={resolvedVariants}
          transition={instant ? { duration: 0 } : enterTransition}
          initial='enter'
          animate='center'
          exit='exit'
          {...motionProps}
        >
          {children[activeIndex]}
        </motion.div>
      </AnimatePresence>
    </div>
  );
}
