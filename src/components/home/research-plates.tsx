import { ComparisonCover } from '../research-experiment/tide-cover';

const panels = [
  { image: '/images/research-motion/sasbo-clean.webp', en: 'Original', zh: '原图', alt: 'Original dog photograph' },
  { image: '/images/research-motion/sasbo-attack.webp', en: 'SASBO', zh: 'SASBO', alt: 'Dog photograph with sparse changes' },
  { image: '/images/research-motion/sasbo-map.webp', en: 'RGB Δ', zh: '稀疏通道', alt: 'Changed color channels' },
];

export function SasboCover() {
  return <ComparisonCover panels={panels} />;
}
