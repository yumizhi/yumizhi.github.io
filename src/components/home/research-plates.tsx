'use client';

import { asset } from '@/lib/paths';
import { Localized, useLanguage } from '../language';
import { TransitionLink } from '../providers';
import { ComparisonCover, tidePanels } from '../research-experiment/tide-cover';

const sasboPanels = [
  { image: '/images/research-motion/sasbo-clean.webp', en: 'Original', zh: '原图', alt: 'Original dog photograph' },
  { image: '/images/research-motion/sasbo-attack.webp', en: 'SASBO', zh: 'SASBO', alt: 'Dog photograph with sparse changes' },
  { image: '/images/research-motion/sasbo-map.webp', en: 'RGB changes', zh: '通道变化', alt: 'Changed color channels' },
];

export function SasboCover() {
  return <ComparisonCover panels={sasboPanels} />;
}

// On Home the three images share one link. Put the key below the pictures
// so even the bottom row of changed channels stays visible.
export function ResearchPlate({ study, href }: { study: 'tide' | 'sasbo'; href: string }) {
  const { language } = useLanguage();
  const tide = study === 'tide';
  const panels = tide ? tidePanels : sasboPanels;
  const label = tide
    ? { en: 'TIDE, Figure 2. Street scenes generated with the same prompt and seed.', zh: 'TIDE 论文图 2，同一提示词和随机种子下生成的街景。' }
    : { en: 'SASBO, Figure 1. The colored dots show which RGB channels changed.', zh: 'SASBO 论文图 1，彩色点标出改动过的 RGB 通道。' };
  return (
    <figure className="ph-study-media" aria-label={label[language]}>
      <TransitionLink transitionTypes={['browse']} href={href} className="ph-preview comparison-cover" tabIndex={-1} aria-hidden="true">
        {panels.map(panel => (
          <img key={panel.image} src={asset(panel.image)} alt="" loading={tide ? 'eager' : 'lazy'} />
        ))}
      </TransitionLink>
      <figcaption>
        {panels.map(panel => <span key={panel.image}><Localized en={panel.en} zh={panel.zh} /></span>)}
      </figcaption>
    </figure>
  );
}
