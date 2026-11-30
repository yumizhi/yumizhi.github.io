'use client';

import { useEffect, useRef, useState, type ComponentType, type ReactNode } from 'react';
import { Player, type PlayerRef } from '@remotion/player';
import { useTheme } from 'next-themes';
import { Pause, Play } from 'lucide-react';
import { useReducedMotionPreference } from './use-reduced-motion-preference';
import { Localized, useLanguage } from './language';
import './apple-canvas.css';

export function useCompositionAppearance() {
  const { resolvedTheme } = useTheme();
  const [webGL, setWebGL] = useState<boolean | null>(null);

  useEffect(() => {
    const gl = document.createElement('canvas').getContext('webgl2');
    setWebGL(Boolean(gl));
    gl?.getExtension('WEBGL_lose_context')?.loseContext();
  }, []);

  // Match the light, shader-free static frame on the first client render.
  return { dark: webGL !== null && resolvedTheme === 'dark', hasWebGL: webGL === true };
}

export type RemotionAct = {
  id: string;
  frame: number;
  endFrame: number;
  label: { en: string; zh: string };
  summary: { en: string; zh: string };
};

type StageProps<P extends Record<string, unknown>> = {
  id: string;
  stageId?: string;
  className?: string;
  stageClassName?: string;
  stageData?: Record<string, string>;
  eyebrow: { en: string; zh: string };
  captionLead: { en: string; zh: string };
  captionBody: { en: string; zh: string };
  acts: readonly RemotionAct[];
  durationInFrames: number;
  fps?: number;
  width?: number;
  height?: number;
  inFrame?: number | null;
  outFrame?: number | null;
  defaultReducedFrame?: number;
  component: ComponentType<P>;
  inputProps: P;
  extraControls?: (api: { seekTo: (frame: number) => void; resume: () => void }) => ReactNode;
};

export function RemotionStage<P extends Record<string, unknown>>({
  id,
  stageId,
  className = '',
  stageClassName = '',
  stageData,
  eyebrow,
  captionLead,
  captionBody,
  acts,
  durationInFrames,
  fps = 30,
  width = 1120,
  height = 600,
  inFrame = null,
  outFrame = null,
  defaultReducedFrame,
  component,
  inputProps,
  extraControls,
}: StageProps<P>) {
  const figureRef = useRef<HTMLElement>(null);
  const playerRef = useRef<PlayerRef>(null);
  const onScreenRef = useRef(false);
  const userPausedRef = useRef(false);

  const reduced = useReducedMotionPreference(false);
  const { language } = useLanguage();
  const zh = language === 'zh';

  const initialFrame = inFrame ?? 0;
  const [paused, setPaused] = useState(false);
  const [frame, setFrame] = useState(initialFrame);

  const activeActIndex = Math.max(
    0,
    acts.findIndex(act => frame >= act.frame && frame <= act.endFrame),
  );
  const activeAct = acts[activeActIndex] ?? acts[0];

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    const onFrame = (e: { detail: { frame: number } }) => {
      setFrame(e.detail.frame);
    };
    player.addEventListener('frameupdate', onFrame);
    return () => {
      player.removeEventListener('frameupdate', onFrame);
    };
  }, []);

  useEffect(() => {
    const player = playerRef.current;
    if (!player) return;
    if (reduced) {
      player.pause();
      const target = defaultReducedFrame ?? Math.floor(durationInFrames * 0.58);
      player.seekTo(target);
      setFrame(target);
      return;
    }
  }, [reduced, defaultReducedFrame, durationInFrames]);

  useEffect(() => {
    if (reduced) return;
    const node = figureRef.current;
    if (!node) return;
    const observer = new IntersectionObserver(
      ([entry]) => {
        onScreenRef.current = entry.isIntersecting;
        const player = playerRef.current;
        if (!player) return;
        if (entry.isIntersecting && !userPausedRef.current) {
          player.play();
        } else {
          player.pause();
        }
      },
      { threshold: 0 },
    );
    observer.observe(node);
    return () => observer.disconnect();
  }, [reduced]);

  function togglePause() {
    const player = playerRef.current;
    const nextPaused = !userPausedRef.current;
    userPausedRef.current = nextPaused;
    setPaused(nextPaused);
    if (!player) return;
    if (nextPaused) player.pause();
    else if (onScreenRef.current) player.play();
  }

  function jumpToAct(targetFrame: number) {
    const player = playerRef.current;
    setFrame(targetFrame);
    if (!player) return;
    player.seekTo(targetFrame);
    if (!reduced && !userPausedRef.current && onScreenRef.current) {
      player.play();
    }
  }

  function resume() {
    userPausedRef.current = false;
    setPaused(false);
    if (!reduced && onScreenRef.current) {
      playerRef.current?.play();
    }
  }

  function seekTo(targetFrame: number) {
    setFrame(targetFrame);
    playerRef.current?.seekTo(targetFrame);
  }

  const progressPct = Math.min(100, Math.max(0, (frame / Math.max(1, durationInFrames - 1)) * 100));

  return (
    <figure id={id} ref={figureRef} className={`apple-visual remotion-figure ${className}`.trim()}>
      <div
        id={stageId}
        className={`apple-visual-stage remotion-stage-shell ${stageClassName}`.trim()}
        {...stageData}
      >
        <div className="apple-visual-header remotion-stage-header">
          <div className="apple-visual-title">
            <span><Localized {...eyebrow} /></span>
            <strong aria-live="polite"><Localized {...activeAct.summary} /></strong>
          </div>
          <div className="apple-visual-controls" role="group" aria-label={zh ? '动画播放控制' : 'Animation controls'}>
            {!reduced && (
              <button
                type="button"
                className="apple-visual-btn"
                onClick={togglePause}
                aria-label={paused ? (zh ? '继续播放' : 'Resume') : (zh ? '暂停' : 'Pause')}
              >
                {paused ? <Play size={13} aria-hidden="true" /> : <Pause size={13} aria-hidden="true" />}
                <span>{paused ? <Localized en="Resume" zh="继续播放" /> : <Localized en="Pause" zh="暂停" />}</span>
              </button>
            )}
            {extraControls?.({ seekTo, resume })}
          </div>
        </div>

        <div className="remotion-viewport" style={{ aspectRatio: `${width} / ${height}` }}>
          <Player
            ref={playerRef}
            component={component}
            inputProps={inputProps}
            durationInFrames={durationInFrames}
            fps={fps}
            compositionWidth={width}
            compositionHeight={height}
            initialFrame={initialFrame}
            inFrame={inFrame}
            outFrame={outFrame}
            loop
            autoPlay={false}
            controls={false}
            clickToPlay={false}
            doubleClickToFullscreen={false}
            spaceKeyToPlayOrPause={false}
            acknowledgeRemotionLicense
            noSuspense
            style={{
              width: '100%',
              aspectRatio: `${width} / ${height}`,
            }}
          />
        </div>

        <div className="remotion-timeline-bar">
          <div className="remotion-progress-track" aria-hidden="true">
            <div className="remotion-progress-fill" style={{ width: `${progressPct}%` }} />
          </div>
          <div className="remotion-act-pills" role="group" aria-label={zh ? '动画阶段跳转' : 'Animation chapters'}>
            {acts.map((act, index) => {
              const isCurrent = index === activeActIndex;
              return (
                <button
                  key={act.id}
                  type="button"
                  className="remotion-act-pill"
                  data-active={isCurrent || undefined}
                  aria-pressed={isCurrent}
                  onClick={() => jumpToAct(act.frame + 12)}
                >
                  <span className="remotion-act-num">0{index + 1}</span>
                  <span className="remotion-act-label"><Localized {...act.label} /></span>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      <figcaption>
        <strong><Localized {...captionLead} /></strong>{' '}
        <Localized {...captionBody} />
      </figcaption>
    </figure>
  );
}
