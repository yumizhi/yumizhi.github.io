'use client';

import { useState } from 'react';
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
  const scene = scenes.find(item => item.id === sceneId) ?? scenes[0];
  const { language } = useLanguage();
  return <figure id="image-comparison" className="tide-comparison">
    <PillSwitch label={language === 'zh' ? '选择场景' : 'Image prompt'}
      items={scenes.map(item => ({ value: item.id, label: item[language] }))}
      value={sceneId} onChange={setSceneId} />
    <div className="comparison-methods">
      {methods.map(({value, label}) => <div key={value}>
        <img width={226} height={226} src={sample(value, sceneId)} alt={label + ' · ' + scene[language]} loading="lazy" />
        <span>{value === 'clean' ? <Localized en="Unmarked" zh="无水印" /> : label}</span>
      </div>)}
    </div>
      <figcaption className="tide-figure-note">
        <span><strong><Localized en="Figure 2." zh="图 2。" /></strong>{' '}<Localized {...caption} /></span>
        <a href={asset(original)} target="_blank" rel="noreferrer"><Localized en="Full figure" zh="完整原图" /></a>
      </figcaption>
  </figure>;
}
