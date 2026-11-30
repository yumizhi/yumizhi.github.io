'use client';

import { useState } from 'react';
import { ArrowUpRight, ChevronDown } from 'lucide-react';
import { asset } from '@/lib/paths';
import { Localized, useLanguage } from '../language';
import './results.css';

const pdf = asset('/files/tide-neurips-2026.pdf');
const edits = [
  {
    id: 'rotate', en: 'Rotation', zh: '旋转',
    text: {
      en: 'The tower leans across the frame and the wheels move up its right edge. Rotating the square also exposes empty corners. The detail is still recognisable, but both its position and orientation have changed by the time the image reaches the encoder.',
      zh: '钟楼横过画面，车轮转到右边缘，原来的方形画面也露出了黑角。建筑和汽车仍然清晰可辨，送进编码器时，同一处细节的位置与朝向已经变了。',
    },
  },
  {
    id: 'crop', en: 'Crop', zh: '裁剪',
    text: {
      en: 'The clock tower fills more of the scene and the front of the car runs past the edge. The retained patch is resized to fill the frame. The verifier receives less of the original scene, with the remaining features at a different scale.',
      zh: '钟楼占据更大一片画面，车头则伸出了右边缘。裁剪把保留下来的区域重新放大到原尺寸。送进检测器的图像少了一圈内容，余下的特征也换了尺度。',
    },
  },
  {
    id: 'blur', en: 'Blur', zh: '模糊',
    text: {
      en: 'The tower stays in place, but the spire and windows lose their sharp edges. Gaussian blur averages neighbouring pixels. Their exact local differences are already gone before the verifier begins inversion.',
      zh: '钟楼还在原处，尖顶与窗框的边缘却糊在了一起。高斯模糊对邻近像素取加权平均。验证器开始反演时，原本相邻像素之间的细微差别已经被抹平。',
    },
  },
  {
    id: 'noise', en: 'Noise', zh: '噪声',
    text: {
      en: 'Coloured grain is easiest to spot on the car door and in the open sky. The scene retains its geometry. Random variation now sits on top of its fine detail, changing the pixel values from which the latent must be recovered.',
      zh: '彩色颗粒在车门和天空这些颜色平缓的区域尤其明显。图像的构图依旧，原本的细节上却多了一层随机起伏。反演只能从这些已经改变的像素值出发。',
    },
  },
  {
    id: 'jpeg', en: 'JPEG', zh: 'JPEG 压缩',
    text: {
      en: 'The car holds its position, and the roofline still meets the window at the same place. JPEG quantises coefficients within blocks of the image. Subtle changes in tone or texture can disappear even when the picture looks much the same at this size.',
      zh: '车的位置没有变，屋檐和窗框依旧在原处相接。JPEG 把图像分块后对变换系数量化。即便按这个尺寸看构图几乎相同，细微的色调变化和纹理也可能在压缩时丢失。',
    },
  },
] as const;
const scenes = [
  { id: 'street', en: 'Clock tower and street', zh: '钟楼与街道' },
  { id: 'car', en: 'DeLorean beside a cabin', zh: '小屋旁的 DeLorean' },
] as const;

function EditingPlate() {
  const [selected, setSelected] = useState<string>(edits[0].id);
  const edit = edits.find(item => item.id === selected) ?? edits[0];
  const { language } = useLanguage();
  return <figure className="tide-edit-figure detail-text">
    <div className="tide-edit-spread">
      <div className="tide-edit-pairs">
        <div className="tide-edit-colhead"><Localized en="Scene reference" zh="同场景参照" /></div>
        <div className="tide-edit-colhead tide-edit-active"><Localized en={edit.en} zh={edit.zh} /></div>
        {scenes.map(scene => <div className="tide-edit-row" key={scene.id}>
          <img loading="lazy" width="226" height="226" src={asset('/images/tide-paper/fig9-' + scene.id + '-reference.webp')} alt={scene[language]} />
          <img loading="lazy" width="226" height="226" src={asset('/images/tide-paper/fig5-' + scene.id + '-' + edit.id + '.webp')} alt={scene[language] + ' · ' + edit[language]} />
        </div>)}
      </div>
      <div className="tide-edit-notes">
        <div className="tide-edit-switch">
          <label htmlFor="tide-edit-choice"><Localized en="Image edit" zh="图像编辑" /></label>
          <div className="tide-edit-select">
            <select id="tide-edit-choice" value={edit.id} onChange={e => setSelected(e.target.value)}>
              {edits.map(item => <option key={item.id} value={item.id}>{item[language]}</option>)}
            </select>
            <ChevronDown size={15} aria-hidden="true"/>
          </div>
        </div>
        <p aria-live="polite"><Localized {...edit.text} /></p>
      </div>
    </div>
    <figcaption><Localized en="Left, the same scenes in the TIDE row of Figure 9. Right, the paper’s edited examples from Figure 5." zh="左列为论文图 9 中 TIDE 生成的同场景参照，右列是图 5 给出的编辑样例。" />
      {' '}<a href={pdf + '#page=14'}><Localized en="Figure 5" zh="图 5" /></a>{' · '}<a href={pdf + '#page=21'}><Localized en="Figure 9" zh="图 9" /></a>
    </figcaption>
  </figure>;
}

export function TideResults() {
  return <section id="examples" className="tide-results tide-bound tide-evidence-results">
    <header id="timing" className="tide-chapter-head"><h2 id="verification"><Localized en="Reading the watermark after an edit" zh="图片经过编辑以后" /></h2></header>
    <p className="tide-prose"><Localized en="The file that comes back may have lost its edges to a crop, or picked up black corners after a rotation. The examples below show the file the verifier has to work with." zh="图片传出去再回来，可能已经裁过边，也可能旋转后多了几个黑角。下图右列就是验证时可能收到的文件。" /></p>
    <EditingPlate />
    <p className="tide-prose"><Localized en="TIDE works backwards from the file it receives, as far as the point where it originally wrote the mark. It compares the signal recovered there with the stored pattern. A rotated image shifts the positions and orientations the model works from, which helps explain why rotation was the hardest of these five edits in the paper’s SD 2.1 experiments." zh="TIDE 从收到的文件倒推，回到最初写入水印的位置，再把读回的信号和保存的图样比对。旋转连车轮和钟楼尖顶的朝向都改了，倒推所依赖的画面也随之改变。在论文的 SD 2.1 实验里，这五种编辑中最难应对的就是旋转。" />{' '}<a className="tide-results-source" href={pdf+'#page=8'}><Localized en="Table 3" zh="表 3" /><ArrowUpRight size={13} aria-hidden="true" /></a></p>
  </section>;
}
