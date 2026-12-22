'use client';

import { useEffect, useRef, useState } from 'react';
import { asset } from '@/lib/paths';
import type { Paper } from '@/lib/content';
import { Localized, useLanguage } from '../language';
import { PillSwitch } from '../pill-switch';

const methods = [{ value: 'clean', label: 'Unmarked' }, { value: 'tree', label: 'Tree-Ring' }, { value: 'robin', label: 'ROBIN' }, { value: 'tide', label: 'TIDE' }];
const scenes = [
  { id: 'car', en: 'Sports car', zh: '跑车' }, { id: 'interior', en: 'Interior', zh: '室内' },
  { id: 'guitar', en: 'Guitarist', zh: '吉他手' }, { id: 'street', en: 'Street', zh: '街景' }, { id: 'robot', en: 'Robot', zh: '机器人' },
];
const sample = (method: string, scene: string) => asset(`/images/tide-paper/${method}-${scene}.webp`);

export function TideComparison({ original, caption }: { original: string; caption: Paper['imageCaption'] }) {
  const [sceneId, setSceneId] = useState('street');
  const [failedScene, setFailedScene] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const request = useRef(0);
  useEffect(() => () => { request.current++; }, []);

  async function selectScene(next: string) {
    const ticket = ++request.current;
    setFailedScene(null);
    setLoading(true);
    try {
      // Keep the current four columns together until the next set can be displayed.
      await Promise.all(methods.map(({ value }) => {
        const image = new Image();
        image.src = sample(value, next);
        return image.decode();
      }));
      if (request.current === ticket) setSceneId(next);
    } catch {
      if (request.current === ticket) setFailedScene(next);
    } finally {
      if (request.current === ticket) setLoading(false);
    }
  }
  const scene = scenes.find(item => item.id === sceneId) ?? scenes[0];
  const { language } = useLanguage();
  return <figure id="image-comparison" className="tide-comparison">
    <p className="figure-instruction"><Localized en="Choose a scene to compare the watermark methods." zh="选择场景，对比各水印方法。" /></p>
    <PillSwitch label={language === 'zh' ? '选择场景' : 'Image prompt'}
      items={scenes.map(item => ({ value: item.id, label: item[language] }))}
      value={sceneId} onChange={selectScene} />
    <div
      className="comparison-methods"
      aria-busy={loading}
      style={{
        opacity: loading ? 0.68 : 1,
        transition: 'opacity 160ms var(--ease-out)',
      }}
    >
      {methods.map(({value, label}) => {
        const isTide = value === 'tide';
        return <div key={value} data-method={value}>
          <img
            width={226}
            height={226}
            src={sample(value, sceneId)}
            alt={label + ' · ' + scene[language]}
            loading="lazy"
            style={isTide ? { outline: '1.5px solid var(--nju-border)', outlineOffset: '1px' } : undefined}
          />
          <span
            style={isTide ? {
              display: 'inline-block',
              color: 'var(--nju)',
              fontWeight: 650,
              borderBottom: '1.5px solid var(--nju)',
              paddingBottom: '1px',
            } : undefined}
          >
            {value === 'clean' ? <Localized en="Unmarked" zh="无水印" /> : label}
          </span>
        </div>;
      })}
    </div>
    {failedScene && <p role="status">
      <Localized en="This image set could not be loaded." zh="该组图像尚未加载。" />{' '}
      <button type="button" onClick={() => selectScene(failedScene)}><Localized en="Retry" zh="重试" /></button>
    </p>}
    <figcaption className="tide-figure-note">
        <span><strong><Localized en="Figure 2." zh="图 2。" /></strong>{' '}<Localized {...caption} /></span>
        <a href={asset(original)} target="_blank" rel="noreferrer"><Localized en="Full figure" zh="完整原图" /></a>
      </figcaption>
  </figure>;
}
