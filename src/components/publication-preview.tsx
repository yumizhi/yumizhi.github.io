'use client';

import { useLayoutEffect, useRef, useState } from 'react';
import { asset } from '@/lib/paths';
import { Localized } from './language';
import { PreviewMaterial } from './preview-material';

const proofs = {
  tide: { file: '/images/tide-paper/tide-street.webp', en: 'Street scene · Figure 2', zh: '街景样本 · 图 2' },
  sasbo: { file: '/images/sasbo-method-poster.webp', en: 'Sparse support and channel changes', zh: '稀疏扰动的位置与通道变化' },
  'sparse-meta-learning': { file: '/images/sam-method-overview.svg', en: 'Classifier groups and transfer evaluation', zh: '分类器分组与迁移评估' },
};
type Slug = keyof typeof proofs;
export const previewMedia = '(min-width: 1040px) and (hover: hover) and (pointer: fine)';

export function PublicationPreview({ slug, hidden }: { slug: string; hidden: boolean }) {
  const [enabled, setEnabled] = useState(false);
  const [decoded, setDecoded] = useState<Slug | null>(null);
  const frame = useRef<HTMLDivElement>(null);
  useLayoutEffect(() => {
    const media = window.matchMedia(previewMedia);
    const update = () => setEnabled(media.matches);
    update();
    media.addEventListener('change', update);
    return () => media.removeEventListener('change', update);
  }, []);
  useLayoutEffect(() => {
    if (!enabled || !(slug in proofs)) return;
    let current = true;
    const image = frame.current?.querySelector<HTMLImageElement>(`[data-slug="${slug}"]`);
    if (image?.complete && image.naturalWidth) {
      setDecoded(slug as Slug);
      return;
    }
    image?.decode().then(() => { if (current) setDecoded(slug as Slug); }).catch(() => {});
    return () => { current = false; };
  }, [enabled, slug]);
  if (!enabled) return null;
  const selected = Object.keys(proofs).indexOf(decoded ?? slug);
  const place = (index:number) => ({ transform: `translateX(${(index-selected)*100}%)` });
  return <aside className="publication-margin" aria-hidden="true" inert>
    <figure data-visible={Boolean(decoded && !hidden)}>
      <div className="publication-proof" ref={frame}>
        <PreviewMaterial surface="publication" />
        {Object.entries(proofs).map(([key, item],index) =>
          <img key={key} style={place(index)} data-slug={key} data-shown={key === decoded} src={asset(item.file)} alt="" decoding="async" />)}
      </div>
      <figcaption>{Object.entries(proofs).map(([key,item],index)=><span key={key} style={place(index)}><Localized en={item.en} zh={item.zh}/></span>)}</figcaption>
    </figure>
  </aside>;
}
