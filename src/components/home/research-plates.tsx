'use client';

import { ArrowLeftRight } from 'lucide-react';
import { ReactCompareSliderCssVars } from 'react-compare-slider/consts';
import { HandleRoot, Item, Provider, Root } from 'react-compare-slider/components';
import { useReactCompareSlider } from 'react-compare-slider/hooks';
import { Localized, useLanguage } from '@/components/language';
import { asset } from '@/lib/paths';
import './home-previews.css';
import './sasbo-plate.css';

export function SasboPlate() {
  const { language } = useLanguage();
  const flower = asset('/images/research-motion/sasbo-flower-attack.webp');
  const map = asset('/images/research-motion/sasbo-flower-map.webp');
  const comparison = useReactCompareSlider({ defaultPosition: 64, boundsPadding: '20px',
    onlyHandleDraggable: true, keyboardIncrement: '6%', transition: '' });
  return (
    <div className="ph-preview ph-preview--sasbo">
      <Provider {...comparison}>
        <Root className="ph-sasbo-slider" style={{ overflow: 'clip' }}>
          {(['itemOne', 'itemTwo'] as const).map((item) => {
            const mask = item === 'itemOne';
            return <Item key={item} item={item}>
              <div className={'sasbo-single-field'+(mask ? ' sasbo-single-field--marks' : '')}>
                <div className="sasbo-registered-frame">
                  <img src={flower} alt={mask ? '' : (language === 'zh' ? '论文原例中停在花上的蝴蝶' : 'A butterfly resting on purple flowers, from the SASBO paper')} width="139" height="139" />
                  {mask && <>
                    <img className="sasbo-overlay" src={map} width="139" height="139"
                      alt={language === 'zh' ? '扰动图与原图对齐，圆圈标出其中三个通道改动' : 'Published change map registered to the image, with three altered channels circled'} />
                    {[[29,39],[90,63],[98,124]].map(([x,y]) => <i key={x} className="sasbo-pin"
                      style={{left: (x+.5)/139*100+'%',top:(y+.5)/139*100+'%'}} aria-hidden="true" />)}
                  </>}
                </div>
              </div>
            </Item>;
          })}
          <HandleRoot className="ph-compare-divider"
            style={{
              justifyContent: 'center',
              left: `var(${ReactCompareSliderCssVars.currentPosition})`,
              translate: '-50% 0',
              width: '2.75rem',
              pointerEvents: 'auto',
            }}
            aria-label={language === 'zh' ? '拖动对比样本与像素扰动图' : 'Drag to compare the image and pixel map'}>
            <span className="ph-compare-handle reader-glass" aria-hidden="true"><ArrowLeftRight size={16} /></span>
          </HandleRoot>
        </Root>
      </Provider>
      <div className="sasbo-scale-labels" aria-hidden="true">
        <span><Localized en="Changed channels" zh="改动通道" /></span><span><Localized en="Image" zh="样本" /></span>
      </div>
    </div>
  );
}
