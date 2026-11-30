import { Localized } from '@/components/language';
import { asset } from '@/lib/paths';
import './tide-cover.css';

const views = [
  { key: 'tree', label: 'Tree-Ring', en: 'Rear of the car', zh: '车尾' },
  { key: 'tide', label: 'TIDE', en: 'Front of the car', zh: '车头' },
];

export function TideCover({ priority = false }: { priority?: boolean }) {
  return <figure className="tide-cover-pair">
    <div className="tide-cover-views">
      {views.map(view => (
        <div className="tide-cover-view" key={view.key}>
          <img src={asset('/images/tide-paper/' + view.key + '-car.webp')}
            alt="" width={226} height={226} loading={priority ? 'eager' : 'lazy'} />
          <span className="tide-cover-label">
            {view.label}<span className="sr-only"> · <Localized en={view.en} zh={view.zh} /></span>
          </span>
        </div>
      ))}
    </div>
    <figcaption><Localized en="Same prompt, same seed" zh="同一提示词、同一随机种子" /></figcaption>
  </figure>;
}
