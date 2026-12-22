'use client';

// Motion Primitives registry (MIT). See LICENSE.
import {
  Children,
  cloneElement,
  isValidElement,
  useEffect,
  useId,
  useState,
  type MouseEvent,
  type ReactElement,
  type ReactNode,
} from 'react';
import {
  AnimatePresence,
  motion,
  useReducedMotion,
  type Transition,
} from 'motion/react';
import { cn } from '@/lib/utils';

type AnimatedBackgroundItemProps = {
  'data-id': string;
  'data-checked'?: 'true' | 'false';
  'data-animated-bg'?: 'active';
  className?: string;
  children?: ReactNode;
  onClick?: (event: MouseEvent<HTMLElement>) => void;
  onMouseEnter?: (event: MouseEvent<HTMLElement>) => void;
  onMouseLeave?: (event: MouseEvent<HTMLElement>) => void;
};

export type AnimatedBackgroundProps = {
  children:
    | ReactElement<AnimatedBackgroundItemProps>[]
    | ReactElement<AnimatedBackgroundItemProps>;
  defaultValue?: string;
  onValueChange?: (newActiveId: string | null) => void;
  className?: string;
  transition?: Transition;
  enableHover?: boolean;
};

const defaultSpringTransition: Transition = {
  type: 'spring',
  bounce: 0,
  duration: 0.22,
};

export function AnimatedBackground({
  children,
  defaultValue,
  onValueChange,
  className,
  transition,
  enableHover = false,
}: AnimatedBackgroundProps) {
  const [activeId, setActiveId] = useState<string | null>(defaultValue ?? null);
  const [finePointer, setFinePointer] = useState(false);
  const prefersReducedMotion = useReducedMotion();
  const uniqueId = useId();

  useEffect(() => {
    if (defaultValue !== undefined) {
      setActiveId(defaultValue);
    }
  }, [defaultValue]);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine)');
    const sync = () => setFinePointer(mq.matches);
    sync();
    mq.addEventListener('change', sync);
    return () => mq.removeEventListener('change', sync);
  }, []);

  const canAnimate = enableHover
    ? finePointer && !prefersReducedMotion
    : !prefersReducedMotion;

  const baseTransition = transition ?? defaultSpringTransition;
  const resolvedTransition: Transition = {
    ...baseTransition,
    opacity: { duration: 0.14, ease: [0.23, 1, 0.32, 1] },
  };

  function handleSetActiveId(id: string | null) {
    setActiveId(id);
    onValueChange?.(id);
  }

  return Children.map(children, (child, index) => {
    if (!isValidElement<AnimatedBackgroundItemProps>(child)) return child;

    const id = child.props['data-id'];
    if (!id) return child;

    const isActive = activeId === id;
    const showHighlight = canAnimate && isActive;

    const interactionProps = canAnimate
      ? enableHover
        ? {
            onMouseEnter: (event: MouseEvent<HTMLElement>) => {
              child.props.onMouseEnter?.(event);
              handleSetActiveId(id);
            },
            onMouseLeave: (event: MouseEvent<HTMLElement>) => {
              child.props.onMouseLeave?.(event);
              handleSetActiveId(null);
            },
          }
        : {
            onClick: (event: MouseEvent<HTMLElement>) => {
              child.props.onClick?.(event);
              handleSetActiveId(id);
            },
          }
      : {};

    return cloneElement(
      child,
      {
        key: child.key ?? index,
        className: cn('relative', child.props.className),
        'data-checked': showHighlight ? 'true' : 'false',
        'data-animated-bg': canAnimate ? 'active' : undefined,
        ...interactionProps,
      },
      <>
        {canAnimate ? (
          <AnimatePresence initial={false}>
            {showHighlight && (
              <motion.div
                layoutId={`background-${uniqueId}`}
                aria-hidden="true"
                className={cn(
                  'pointer-events-none absolute inset-0 z-0',
                  className,
                )}
                transition={resolvedTransition}
                initial={{ opacity: defaultValue ? 1 : 0 }}
                animate={{ opacity: 1 }}
                exit={{
                  opacity: 0,
                  transition: { duration: 0.12, ease: [0.4, 0, 1, 1] },
                }}
              />
            )}
          </AnimatePresence>
        ) : null}
        {child.props.children}
      </>,
    );
  });
}
