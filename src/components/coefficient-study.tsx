'use client';

import { useRef } from 'react';
import { motion, useScroll, useTransform } from 'motion/react';
import { useLanguage } from './language';
import { useReducedMotionPreference } from './use-reduced-motion-preference';

export function CoefficientStudy() {
  const ref = useRef<HTMLElement>(null);
  const { language } = useLanguage();
  const zh = language === 'zh';
  const reduced = useReducedMotionPreference();
  const { scrollYProgress } = useScroll({target: ref, offset: ['start 86%', 'center 44%']});
  // The axis is measured in quantization steps. Both examples start at 2.35.
  const even = useTransform(scrollYProgress, [0, 1], [202.2, 177]);
  const odd = useTransform(scrollYProgress, [0, 1], [202.2, 249]);
  return <figure ref={ref} className="coefficient-study" id="coefficient-study">
    <h4>{zh ? '一个系数怎样携带一个比特' : 'Writing one bit into a coefficient'}</h4>
    <svg viewBox="0 0 360 158" role="img" aria-label={zh ? '同一起点 2.35，写零移向偶数 2，写一移向奇数 3。' : 'From 2.35, writing zero moves to 2 and writing one moves to 3.'}>
      {[0, 1].map(bit => {
        const y = 47 + bit * 61;
        return <g key={bit}>
          <text x="4" y={y+4}>{zh ? '写入 ' : 'Bit '}{bit}</text>
          <line className="axis" x1="94" y1={y} x2="328" y2={y} />
          {[1,2,3,4].map(n => <g key={n}>
            <line className="axis" x1={33+n*72} x2={33+n*72} y1={y-5} y2={y+5} />
            <text textAnchor="middle" x={33+n*72} y={y+23}>{n}</text>
          </g>)}
          <circle className="origin" cx="202.2" cy={y} r="5.5" />
          <motion.circle className="encoded" cx={reduced ? (bit ? 249 : 177) : (bit ? odd : even)} cy={y} r="6" />
        </g>;
      })}
      <text x="204" y="20" textAnchor="middle">2.35</text>
    </svg>
    <figcaption>{zh ? '把一个图像块的系数除以量化步长，假设得到 2.35。空心圆是原值。要写 0，就把它移到最近的偶数级 2；要写 1，就移到最近的奇数级 3。两行展示同一输入的两种写法。' : 'Suppose the coefficient of one image block is 2.35 quantization steps. The open circle marks the input. To write zero, move to the nearest even level, 2. To write one, move to the nearest odd level, 3. Both rows start with the same input.'}</figcaption>
  </figure>;
}
