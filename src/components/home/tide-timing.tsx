'use client';

import { useEffect, useState } from 'react';
import * as Tabs from '@radix-ui/react-tabs';
import { ArrowRight } from 'lucide-react';
import { animate, LayoutGroup, motion, useMotionValue, useReducedMotion, useTransform } from 'motion/react';
import { useLanguage } from '@/components/language';
import { TransitionLink } from '@/components/providers';
import { injectionData, injectionSteps } from '@/components/research-experiment/injection-data';
import { motionTokens } from '@/lib/motion';
import styles from './tide-timing.module.css';

const trainingStep = 35;
const chartMin = 0.6;
const series = [
  { id: 'adaptive', en: 'TIDE', zh: 'TIDE' },
  { id: 'fixed', en: 'Fixed guidance', zh: '固定引导' },
] as const;

function positionX(index: number) {
  return ((index + 0.5) / injectionSteps.length) * 100;
}

function positionY(value: number) {
  return ((1 - value) / (1 - chartMin)) * 100;
}

function formatRate(rate: number) {
  return `${(rate * 100).toFixed(1)}%`;
}

const sampleIndices = injectionSteps.map((_, index) => index);
const plottedSeries = series.map(item => ({
  ...item,
  rates: injectionData[item.id].map(entry => entry.tpr[5]),
}));

export function TideTiming() {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const reduced = useReducedMotion();
  const [selectedStep, setSelectedStep] = useState(String(trainingStep));
  const index = injectionSteps.findIndex(step => String(step) === selectedStep);
  const duration = reduced ? 0 : 0.32;
  const cursor = useMotionValue(index);
  const x = useTransform(cursor, value => `${positionX(value)}%`);
  // All markers read one position, so each one travels on its own plotted line.
  const adaptiveY = useTransform(cursor, sampleIndices, plottedSeries[0].rates.map(rate => `${positionY(rate)}%`));
  const fixedY = useTransform(cursor, sampleIndices, plottedSeries[1].rates.map(rate => `${positionY(rate)}%`));

  useEffect(() => {
    if (!duration) {
      cursor.jump(index);
      return;
    }
    const playback = animate(cursor, index, { duration, ease: motionTokens.ease });
    return () => playback.stop();
  }, [cursor, duration, index]);

  return (
    <section className={styles.timing} aria-labelledby="home-tide-timing">
      <div className={styles.copy}>
        <h3 id="home-tide-timing">{zh ? '水印何时写入？' : 'When to write the watermark'}</h3>
        <p>{zh
          ? '在 50 步采样中改变同一水印的注入时刻，对照固定引导与 TIDE 的实际检出率。'
          : 'Compare detection at five injection points in a 50-step sampler, using the same learned watermark.'}</p>
        <TransitionLink href="/research/tide/#timing" className={styles.studyLink}>
          {zh ? '查看消融实验' : 'Read the experiment'} <ArrowRight size={14} aria-hidden="true" />
        </TransitionLink>
      </div>

      <figure className={styles.figure}>
        <LayoutGroup>
          <Tabs.Root value={selectedStep} onValueChange={setSelectedStep}>
            <div className={styles.chartHeader}>
              <p>{zh ? '水印检出率' : 'Watermark detection'}</p>
              <div className={styles.key}>
                {plottedSeries.map(item => (
                  <span className={styles.metric} data-series={item.id} key={item.id}>
                    <span className={styles.swatch} aria-hidden="true" />
                    <span>{zh ? item.zh : item.en}</span>
                    <strong>{formatRate(item.rates[index])}</strong>
                  </span>
                ))}
              </div>
            </div>

            <div className={styles.plotArea} aria-hidden="true">
              <div className={styles.axis}><span>100%</span><span>80%</span><span>60%</span></div>
              <div className={styles.plot}>
                <svg className={styles.curves} viewBox="0 0 100 100" preserveAspectRatio="none">
                  <path className={styles.grid} d="M0 0H100M0 50H100M0 100H100" vectorEffect="non-scaling-stroke" />
                  {[...plottedSeries].reverse().map(item => (
                    <polyline key={item.id} className={styles.curve} data-series={item.id}
                      points={item.rates.map((rate, i) => `${positionX(i)},${positionY(rate)}`).join(' ')}
                      vectorEffect="non-scaling-stroke" />
                  ))}
                </svg>
                <motion.div className={styles.cursor} style={{ x }}>
                  <div className={styles.cursorLine} />
                  <motion.div className={styles.markerTrack} style={{ y: adaptiveY }}>
                    <span className={styles.marker} data-series="adaptive" />
                  </motion.div>
                  <motion.div className={styles.markerTrack} style={{ y: fixedY }}>
                    <span className={styles.marker} data-series="fixed" />
                  </motion.div>
                </motion.div>
                {plottedSeries.map(item => item.rates.map((rate, i) => (
                  <span className={styles.measurement} key={`${item.id}-${i}`} data-series={item.id}
                    style={{ left: `${positionX(i)}%`, top: `${positionY(rate)}%` }} />
                )))}
              </div>
            </div>

            <Tabs.List className={styles.steps} aria-label={zh ? '选择水印注入步骤' : 'Choose watermark injection step'}>
              {injectionSteps.map(step => (
                <Tabs.Trigger key={step} value={String(step)} className={styles.step}
                  aria-label={zh ? `第 ${step} 步` : `Step ${step}`}>
                  {selectedStep === String(step) && (
                    <motion.span className={styles.selection} layoutId="home-injection-step" transition={{ duration, ease: motionTokens.ease }} />
                  )}
                  <span>{step}</span>
                </Tabs.Trigger>
              ))}
            </Tabs.List>
            {injectionSteps.map((step, i) => (
              <Tabs.Content value={String(step)} key={step} className="sr-only">
                {zh ? `第 ${step} 步：` : `Step ${step}: `}
                {plottedSeries.map(item => `${zh ? item.zh : item.en} ${formatRate(item.rates[i])}`).join(', ')}
              </Tabs.Content>
            ))}
          </Tabs.Root>
        </LayoutGroup>
        <figcaption className={styles.caption}>
          {zh ? '注入步数 · 五种图像变换的平均检出率，假阳性率为 1%' : 'Injection step · mean over five image transformations at 1% FPR'}
        </figcaption>
      </figure>
    </section>
  );
}
