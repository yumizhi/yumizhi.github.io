'use client';

import { useCallback, useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Pause, Play, ChevronsLeftRight } from 'lucide-react';
import { useLanguage } from '../language';
import { methods, regions, sample, type Method } from './figure-two-data';
import './paired-inspection.css';

type ComparedMethod = Exclude<Method, 'clean'>;
type Props = {
  scene: keyof typeof regions;
  method: ComparedMethod;
  loading: boolean;
  onMethod: (next: ComparedMethod) => void;
};

export function PairedInspection({scene, method, loading, onMethod}: Props) {
  const {language} = useLanguage();
  const zh = language === 'zh';
  const [selection, setSelection] = useState(0);
  const [playing, setPlaying] = useState(false);
  const description = useId();
  const panel = useRef<HTMLDivElement>(null);
  const slider = useRef<HTMLInputElement>(null);
  const frame = useRef(0);
  const direction = useRef(1);
  const position = useRef(50);
  const region = regions[scene][selection];
  const label = methods.find(item => item.value === method)!.label;
  const refLabel = zh ? '无水印' : 'Unmarked';

  function move(value: number) {
    if (!slider.current || !panel.current) return;
    position.current = value;
    slider.current.value = String(value);
    panel.current.style.setProperty('--seam', value+'%');
  }
  const stop = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = 0;
    setPlaying(false);
  }, []);
  useLayoutEffect(() => { stop(); }, [scene, method, loading, stop]);
  useEffect(() => {
    const here = panel.current;
    function hidden() { if (document.hidden) stop(); }
    const observer = new IntersectionObserver(entries => { if (!entries[0]?.isIntersecting) stop(); });
    if (here) observer.observe(here);
    const motion = matchMedia('(prefers-reduced-motion: reduce)');
    motion.addEventListener('change', stop);
    document.addEventListener('visibilitychange',hidden);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame.current);
      motion.removeEventListener('change',stop);
      document.removeEventListener('visibilitychange',hidden);
    };
  }, [stop]);
  function sweep() {
    if (frame.current) { stop(); return; }
    const start = position.current;
    if (start === 0) direction.current = 1;
    if (start === 100) direction.current = -1;
    const end = direction.current > 0 ? 100 : 0;
    const duration = Math.abs(end-start)*26;
    const began = performance.now();
    const tick = (now: number) => {
      const t = Math.min(1,(now-began)/duration);
      move(start+(end-start)*t);
      if (t < 1) frame.current = requestAnimationFrame(tick);
      else { direction.current *= -1; stop(); }
    };
    setPlaying(true);
    frame.current = requestAnimationFrame(tick);
  }
  return <div className="pair-inspection" ref={panel} role="group" aria-label={zh?'图 2 局部对照':'Figure 2 detail comparison'}>
    <span id={description} className="sr-only">{zh
      ? `分界线左侧是无水印参照图，右侧是 ${label}。左右方向键可移动分界线。`
      : `The unmarked reference is on the left and ${label} is on the right. Use the arrow keys to move the divider.`}</span>
    <div className="pair-controls">
      <label>{zh?'对照方法':'Compare with'} <select value={method} onChange={e=>onMethod(e.target.value as Props['method'])}>
        {methods.filter(m=>m.value!=='clean').map(m=><option key={m.value} value={m.value}>{m.label}</option>)}
      </select></label>
      <button className="pair-sweep" type="button" aria-pressed={playing} onClick={sweep}>
        {playing?<Pause size={14}/>:<Play size={14}/>} {playing?(zh?'暂停':'Pause'):(zh?'扫过图像':'Sweep across image')}
      </button>
    </div>
    <div className="pair-layout">
      <div>
        <div className="pair-aperture">
          <img src={sample(method,scene)} alt="" width={226} height={226} />
          <img className="pair-reference" src={sample('clean',scene)} alt="" width={226} height={226} />
          <span aria-hidden="true" className="pair-region" style={{left:(region.x/226*100)+'%',top:(region.y/226*100)+'%'}}/>
          <span aria-hidden="true" className="pair-seam"><span><ChevronsLeftRight size={16}/></span></span>
          <input ref={slider} type="range" min={0} max={100} step={1} defaultValue={50}
            aria-describedby={description} aria-label={zh?'无水印参照图的显示比例':'Share of unmarked reference revealed'}
            onPointerDown={stop} onKeyDown={stop} onInput={event=>{stop();move(event.currentTarget.valueAsNumber);}} />
        </div>
        <div className="pair-legend"><span>{refLabel}</span><span>{label}</span></div>
      </div>
      <div className="pair-detail">
        <fieldset><legend>{zh?'局部对照':'Corresponding details'} <small>66 × 66 px</small></legend>
          {regions[scene].map((r,i)=><button type="button" key={i} aria-pressed={selection===i} onClick={()=>setSelection(i)}>{r[language]}</button>)}
        </fieldset>
        <div className="pair-crops">{(['clean',method] as const).map(m=><div key={m}>
          <svg viewBox={region.x+' '+region.y+' 66 66'} aria-hidden="true"><image href={sample(m,scene)} width="226" height="226"/></svg>
          <span>{m==='clean'?refLabel:label}</span>
        </div>)}</div>
        <p>{region.note[language]}</p>
      </div>
    </div>
  </div>;
}
