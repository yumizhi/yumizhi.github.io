'use client';

import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Columns2 } from 'lucide-react';
import { asset } from '@/lib/paths';
import type { Paper } from '@/lib/content';
import { Localized, useLanguage } from '../language';
import { PillSwitch } from '../pill-switch';
import { PairedInspection } from './paired-inspection';
import { methods, sample, scenes, type Method, type Scene } from './figure-two-data';

export function TideComparison({ original, caption }: { original: string; caption: Paper['imageCaption'] }) {
  const [sceneId, setSceneId] = useState<Scene['id']>('street');
  const [method,setMethod] = useState<Exclude<Method,'clean'>>('tide');
  const [open,setOpen] = useState(false);
  const [retry,setRetry] = useState<Scene['id'] | null>(null);
  const [pending,setPending] = useState(false);
  const request = useRef(0);
  const figure = useRef<HTMLElement>(null);
  const origin = useRef<DOMRect | null>(null);
  const motion = useRef<Animation | null>(null);
  const mounted = useRef(false);
  const [interactive,enable] = useState(false);
  const scene = scenes.find(item=>item.id===sceneId)!;
  const {language} = useLanguage();
  const zh = language === 'zh';

  useEffect(()=>{
    mounted.current = true;
    enable(true);
    return ()=>{mounted.current=false;request.current++;motion.current?.cancel();};
  },[]);

  function subject(expanded: boolean) {
    return figure.current?.querySelector<HTMLElement>(expanded?'.pair-aperture':'[data-figure-method="'+method+'"] img');
  }
  function changeView(expanded: boolean) {
    const box = subject(open)?.getBoundingClientRect();
    origin.current = box && box.bottom>0 && box.top<innerHeight ? box : null;
    motion.current?.cancel();
    setOpen(expanded);
  }
  useLayoutEffect(()=>{
    const from = origin.current;
    origin.current=null;
    const toNode=figure.current?.querySelector<HTMLElement>(open?'.pair-aperture':'[data-figure-method="'+method+'"] img');
    if(!from || !toNode || matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const to=toNode.getBoundingClientRect();
    if(!to.width || !from.width || typeof toNode.animate!=='function') return;
    motion.current=toNode.animate([
      {transformOrigin:'top left',transform:`translate(${from.x-to.x}px,${from.y-to.y}px) scale(${from.width/to.width})`},
      {transformOrigin:'top left',transform:'none'},
    ],{duration:280,easing:'cubic-bezier(.22,1,.36,1)'});
  },[open,method]);

  // Keep the previous complete plate until all four columns of the new scene decode.
  async function read(next: Scene['id'], inspect = false) {
    const ticket=++request.current;
    setRetry(null);
    setPending(true);
    try {
      await Promise.all(methods.map(({value})=>{
        const image=new Image();image.src=sample(value,next);return image.decode();
      }));
      if(!mounted.current || ticket!==request.current) return;
      setSceneId(next);
      if(next==='robot') setOpen(false);
      else if(inspect) changeView(true);
    } catch {
      if(mounted.current && ticket===request.current) setRetry(next);
    } finally {
      if(mounted.current && ticket===request.current) setPending(false);
    }
  }

  return <figure id="image-comparison" className="tide-comparison" ref={figure} data-inspecting={open}>
    <div className="pair-toolbar">
      <PillSwitch label={zh?'选择场景':'Image prompt'} items={scenes.map(item=>({value:item.id,label:item[language]}))}
        value={sceneId} onChange={next=>void read(next)} />
      {interactive && sceneId!=='robot' && <button type="button" className="pair-view" aria-expanded={open}
        onClick={()=>open?changeView(false):void read(sceneId,true)}><Columns2 size={15} aria-hidden="true"/>
        {open?(zh?'返回并排图':'Side by side'):(zh?'叠图细读':'Inspect pair')}</button>}
    </div>
    <div className="comparison-methods" aria-busy={pending}>
      {methods.map(({value,label})=><div key={value} data-figure-method={value}>
        <img width={226} height={226} src={sample(value,sceneId)} alt={label+' · '+scene[language]} loading="lazy"/>
        <span>{value==='clean'?<Localized en="Unmarked" zh="无水印"/>:label}</span>
      </div>)}
    </div>
    {open && sceneId!=='robot' && <PairedInspection loading={pending} scene={sceneId} method={method} onMethod={setMethod}/>}
    {retry && <div className="pair-error" role="status">{zh?'该组图像尚未加载。':'This image set could not be loaded.'}
      {' '}<button type="button" onClick={()=>void read(retry,retry===sceneId&&!open)}>{zh?'重试':'Retry'}</button></div>}
    <figcaption className="tide-figure-note">
      <span><strong><Localized en="Figure 2." zh="图 2。" /></strong>{' '}<Localized {...caption} /></span>
      <a href={asset(original)} target="_blank" rel="noreferrer"><Localized en="Full figure" zh="完整原图" /></a>
    </figcaption>
  </figure>;
}
