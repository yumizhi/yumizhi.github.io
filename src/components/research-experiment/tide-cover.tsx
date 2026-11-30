import { Localized } from '@/components/language';
import { asset } from '@/lib/paths';
import './tide-cover.css';

type Panel = { image: string; en: string; zh: string; alt: string };

export function ComparisonCover({ panels, priority }: { panels: Panel[]; priority?: boolean }) {
  return <figure className="comparison-cover">
    {panels.map(panel => <div key={panel.image}>
      <img src={asset(panel.image)} alt={panel.alt} loading={priority ? 'eager' : 'lazy'} />
      <span><Localized en={panel.en} zh={panel.zh} /></span>
    </div>)}
  </figure>;
}

const panels = [
  { image: '/images/tide-paper/clean-car.webp', en: 'Reference', zh: '无水印', alt: 'Front view of the reference car' },
  { image: '/images/tide-paper/tree-car.webp', en: 'Tree-Ring', zh: 'Tree-Ring', alt: 'Rear view of the car' },
  { image: '/images/tide-paper/tide-car.webp', en: 'TIDE', zh: 'TIDE', alt: 'Front view with TIDE' },
];

export function TideCover({ priority = false }: { priority?: boolean }) {
  return <ComparisonCover panels={panels} priority={priority} />;
}
