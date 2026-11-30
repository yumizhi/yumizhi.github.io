'use client';

import { useState } from 'react';
import { asset } from '@/lib/paths';
import { Localized, useLanguage } from '../language';
import { PillSwitch } from '../pill-switch';
import './results.css';

const pdf = asset('/files/tide-neurips-2026.pdf');
const edits = [
  {
    id: 'rotate',
    en: 'Rotation',
    zh: '空间旋转',
    operator: 'ℱ(R_θ x)(ω) = ℱ(x)(R_θ ω)',
    mechanism: {
      en: 'Spatial rotation by angle θ rotates the 2D Fourier spectrum by the exact same angle θ. Because TIDE’s mask M is a concentric radial annulus, rotating the spectrum keeps the watermark energy inside the annular support while shifting angular phase—making rotation a test of phase sensitivity rather than band loss.',
      zh: '空域旋转 θ 角在数学上等价于二维傅里叶频谱同步旋转 θ 角。由于 TIDE 的掩码 M 是径向对称的同心圆环，频谱旋转后水印能量依然落在同一环形频带内，但角向相位发生偏移——因此旋转检验的是反演轨迹对角向相位重对齐的恢复能力。',
    },
  },
  {
    id: 'crop',
    en: 'Crop',
    zh: '局部裁剪与缩放',
    operator: 'ℱ(w · S_s x) = 𝒲 ∗ [s⁻² ℱ(x)(ω / s)]',
    mechanism: {
      en: 'Cropping and rescaling multiplies the image by a spatial window w (convolving the spectrum with a sinc-like kernel 𝒲) and dilates spatial frequencies by the scale factor s. Because the watermark is woven into multi-scale semantic structures during τ → 0 rather than sitting as a flat plane wave, partial inversion reconstructs the annular template from surviving semantic context.',
      zh: '局部裁剪并放回原尺寸，在频域上等价于先与矩形窗的 sinc 频谱核做卷积，再按缩放因子拉伸频率轴。由于 TIDE 在 τ → 0 阶段通过 35 步正交引导将水印耦合进了多尺度语义特征中，而非单纯在像素表层叠加平面波，部分反演仍能从残存的主体结构中重建中频环带。',
    },
  },
  {
    id: 'blur',
    en: 'Blur',
    zh: '高斯平滑滤波',
    operator: 'ℱ(G_σ ∗ x)(ω) = exp(−½σ²‖ω‖²) · ℱ(x)(ω)',
    mechanism: {
      en: 'Convolving with a Gaussian kernel multiplies the Fourier spectrum by a radially decaying low-pass envelope exp(−½σ²‖ω‖²). Fine high-frequency surface textures near the outer corners of the spectrum attenuate heavily, whereas TIDE’s mid-frequency ring M sits inside the passband where structural contours remain preserved.',
      zh: '空域高斯模糊在频域上直接表现为乘以径向衰减的低通包络 exp(−½σ²‖ω‖²)。位于频谱外围的高频细节纹波会被大幅压制，而 TIDE 选定的中频圆环 M 恰好处在结构轮廓所在的通带半径内，因此主体频谱形态得以幸存。',
    },
  },
  {
    id: 'noise',
    en: 'Noise',
    zh: '加性宽带噪声',
    operator: 'ℱ(x + η)(ω) = ℱ(x)(ω) + 𝒩(0, σ²I)',
    mechanism: {
      en: 'Additive white Gaussian noise distributes flat spectral power uniformly across all 2D frequencies. During null-prompt DDIM inversion (0 → τ), the U-Net’s learned score function acts as a nonlinear manifold projector that denoises broadband perturbations while carrying structured mid-band features back to step τ.',
      zh: '空域加性高斯白噪声在二维频域上均匀摊布为平坦的宽带功率谱底噪。在空提示词部分反演（0 → τ）过程中，扩散模型自身的分数函数（Score Function）充当了流形投影滤波器，在逆向推进时自动抑制非结构化宽带噪声并保留中频环带特征。',
    },
  },
  {
    id: 'jpeg',
    en: 'JPEG',
    zh: '分块余弦量化',
    operator: 'Q_Δ(DCT_{8×8}(x))',
    mechanism: {
      en: 'JPEG partitions the image into 8×8 pixel blocks and quantizes high-frequency DCT coefficients to zero. While shallow pixel-domain watermarks vanish inside the quantization dead-zone, latent-space mid-frequency rings decode through the VAE into coherent multi-pixel spatial structures that survive blockwise rounding.',
      zh: 'JPEG 将图像切分为 8×8 像素块并将高频离散余弦系数截断量化为零。表层微弱像素水印极易落入量化死区而归零，但潜空间中频环经 VAE 解码后会映射为跨像素的连续局部结构，在分块量化舍入下依然保持频谱相关性。',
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
  return (
    <figure className="tide-edit-figure detail-figure">
      <PillSwitch
        label={language === 'zh' ? '图像变换算子' : 'Image edit'}
        value={selected}
        items={edits.map(item => ({ value: item.id, label: item[language] }))}
        onChange={setSelected}
      />
      <div className="tide-edit-spread">
        <div className="tide-edit-pairs">
          <div className="tide-edit-colhead"><Localized en="Unattacked TIDE generation" zh="未受变换的 TIDE 生成图" /></div>
          <div className="tide-edit-colhead tide-edit-active">{edit[language]}</div>
          {scenes.map(scene => (
            <div className="tide-edit-row" key={scene.id}>
              <img loading="lazy" width="226" height="226" src={asset('/images/tide-paper/fig9-' + scene.id + '-reference.webp')} alt={scene[language]} />
              <img loading="lazy" width="226" height="226" src={asset('/images/tide-paper/fig5-' + scene.id + '-' + edit.id + '.webp')} alt={scene[language] + ' · ' + edit[language]} />
            </div>
          ))}
        </div>
        <div className="tide-edit-notes" aria-live="polite">
          <p className="tide-edit-source"><Localized en="Spectral Operator Analysis" zh="频域算子作用机理" /></p>
          <p style={{ fontFamily: 'var(--font-mono)', fontSize: '0.78rem', marginTop: '0.35rem', color: 'var(--foreground)' }}>
            {edit.operator}
          </p>
          <p><Localized {...edit.mechanism} /></p>
        </div>
      </div>
      <figcaption>
        <Localized
          en="Qualitative visual comparison of TIDE generations before (left) and after (right) five geometric and signal-processing operators."
          zh="五类典型几何与信号退化算子作用前（左）与作用后（右）的 TIDE 样本直观对比及频域机理分析。"
        />{' '}
        <a href={pdf + '#page=14'}><Localized en="Figure 5" zh="图 5" /></a>{' · '}
        <a href={pdf + '#page=21'}><Localized en="Figure 9" zh="图 9" /></a>
      </figcaption>
    </figure>
  );
}

export function TideResults() {
  return (
    <div id="timing">
      <p className="tide-prose">
        <Localized
          en="When a watermarked image circulates in the wild, any spatial or compression operator acts as a transformation on its recovered step-τ Fourier spectrum. Understanding why mid-trajectory injection survives these operators requires examining how each transformation perturbs the annular frequency band M."
          zh="当带水印图像在开放网络中流转时，任何空域几何编辑或有损压缩在数学上都等价于对反演潜变量频谱施加了一道算子变换。要理解为什么中段频域环与正交引导能够在退化后保持可检出性，需要从频域作用机理逐一剖析这五类算子对环形频带 M 的影响。"
        />
      </p>
      <EditingPlate />
    </div>
  );
}
