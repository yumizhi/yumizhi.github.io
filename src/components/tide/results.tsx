'use client';

import { useState } from 'react';
import { asset } from '@/lib/paths';
import { Localized, useLanguage } from '../language';
import { PillSwitch } from '../pill-switch';
import './results.css';

const pdf = asset('/files/tide-neurips-2026.pdf');
const edits = [
  { id: 'rotate', en: 'Rotation', zh: '旋转', rate: '96.4%', auc: '0.998', note: { en: 'Rotation shifts both position and orientation. It was the hardest of these five edits at step 35.', zh: '旋转同时改变特征的位置和朝向，是第 35 步写入时这五类编辑中最难检测的一类。' } },
  { id: 'crop', en: 'Crop', zh: '裁剪', rate: '99.9%', auc: '0.999', note: { en: 'The retained region is enlarged to fill the frame. The verifier gets fewer features at a different scale.', zh: '裁剪后，保留区域被放大至原尺寸。可用于验证的特征变少，尺度也变了。' } },
  { id: 'blur', en: 'Blur', zh: '模糊', rate: '98.3%', auc: '0.999', note: { en: 'Gaussian blur smooths local pixel differences, softening window frames and the tower’s spire.', zh: '高斯模糊抹平局部像素差异，窗框和钟楼尖顶的边缘都变得模糊。' } },
  { id: 'noise', en: 'Noise', zh: '噪声', rate: '98.4%', auc: '0.999', note: { en: 'Random grain changes fine-scale values without changing the scene geometry.', zh: '随机颗粒改变了局部像素值，但保留了场景构图。' } },
  { id: 'jpeg', en: 'JPEG', zh: 'JPEG', rate: '98.3%', auc: '0.999', note: { en: 'JPEG quantizes block coefficients. Fine texture can vanish even when the scene looks nearly unchanged.', zh: 'JPEG 对各图像块的变换系数量化。即使构图几乎不变，细微纹理也可能消失。' } },
] as const;
const scenes = [
  { id: 'street', en: 'Clock tower and street', zh: '钟楼与街道' },
  { id: 'car', en: 'DeLorean beside a cabin', zh: '小屋旁的 DeLorean' },
] as const;

function EditingPlate() {
  const [selected, setSelected] = useState<string>(edits[0].id);
  const edit = edits.find(item => item.id === selected) ?? edits[0];
  const { language } = useLanguage();
  return <figure className="tide-edit-figure detail-figure">
    <PillSwitch label={language === 'zh' ? '图像编辑' : 'Image edit'} value={selected}
      items={edits.map(item => ({ value: item.id, label: item[language] }))} onChange={setSelected} />
    <div className="tide-edit-spread">
      <div className="tide-edit-pairs">
        <div className="tide-edit-colhead"><Localized en="Scene reference" zh="同场景参照" /></div>
        <div className="tide-edit-colhead tide-edit-active">{edit[language]}</div>
        {scenes.map(scene => <div className="tide-edit-row" key={scene.id}>
          <img loading="lazy" width="226" height="226" src={asset('/images/tide-paper/fig9-' + scene.id + '-reference.webp')} alt={scene[language]} />
          <img loading="lazy" width="226" height="226" src={asset('/images/tide-paper/fig5-' + scene.id + '-' + edit.id + '.webp')} alt={scene[language] + ' · ' + edit[language]} />
        </div>)}
      </div>
      <div className="tide-edit-notes" aria-live="polite">
        <p className="tide-edit-source"><Localized en="SD 2.1 · Injection step 35" zh="SD 2.1 · 第 35 步写入" /></p>
        <dl>
          <div><dt><Localized en="TPR at 1% FPR" zh="1% 误报率下的检出率" /></dt><dd>{edit.rate}</dd></div>
          <div><dt>AUC</dt><dd>{edit.auc}</dd></div>
        </dl>
        <p><Localized {...edit.note} /></p>
        <a className="tide-results-source" href={pdf+'#page=8'}><Localized en="Table 3" zh="表 3" /></a>
      </div>
    </div>
    <figcaption><Localized en="Same scenes from Figure 9 (left), edited examples from Figure 5 (right)." zh="左为图 9 中 TIDE 的同场景参照，右为图 5 的编辑样例。" />
      {' '}<a href={pdf + '#page=14'}><Localized en="Figure 5" zh="图 5" /></a>{' · '}<a href={pdf + '#page=21'}><Localized en="Figure 9" zh="图 9" /></a>
    </figcaption>
  </figure>;
}

export function TideResults() {
  return <section id="examples" className="tide-results tide-bound tide-evidence-results">
    <header id="timing" className="tide-chapter-head"><h2 id="verification"><Localized en="Reading the watermark after an edit" zh="图片经过编辑以后" /></h2></header>
    <p className="tide-prose"><Localized en="The verifier inverts the file it receives back to the write step, then compares the recovered spectrum with the stored pattern. These published examples show how the input changes under five edits." zh="验证器把收到的图像反演至写入步，再将恢复的频谱与保存的水印图样比对。下方论文原例展示了五种编辑如何改变验证的输入。" /></p>
    <EditingPlate />
  </section>;
}
