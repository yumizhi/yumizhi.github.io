'use client';

import { useMaterial } from '../liquid-glass/use-material';
import { Localized } from '@/components/language';
import { asset } from '@/lib/paths';
import './tide-cover.css';

type Panel = { image: string; en: string; zh: string; alt: string };

export function ComparisonCover({ panels, priority }: { panels: Panel[]; priority?: boolean }) {
  const kit = useMaterial();
  return <figure className="comparison-cover">
    {panels.map(panel => <div key={panel.image}>
      <img src={asset(panel.image)} alt={panel.alt} loading={priority ? 'eager' : 'lazy'} />
      {kit ? <kit.GlassCard className="cover-legend rounded-full" tint={.65} blur={3}
        optics={{tintColor:'#19171e',refraction:.18,borderAlpha:0,outlineAlpha:0}}>
        <Localized en={panel.en} zh={panel.zh}/>
      </kit.GlassCard> : <span><Localized en={panel.en} zh={panel.zh} /></span>}
    </div>)}
  </figure>;
}

export const tidePanels = [
  { image: '/images/tide-paper/clean-street.webp', en: 'Unmarked', zh: '无水印', alt: 'Unmarked generation of the street scene' },
  { image: '/images/tide-paper/tree-street.webp', en: 'Tree-Ring', zh: 'Tree-Ring', alt: 'Street generated with Tree-Ring' },
  { image: '/images/tide-paper/tide-street.webp', en: 'TIDE', zh: 'TIDE', alt: 'Street generated with TIDE' },
];

export function TideCover({ priority = false }: { priority?: boolean }) {
  return <ComparisonCover panels={tidePanels} priority={priority} />;
}
