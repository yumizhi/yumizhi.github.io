import { studyOpenings } from '../paper-figures/study-openings';
import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from '../language';
import { PaperArticle } from '../paper-article';
import { PaperTitle } from '../paper-title';
import { TokenProjection } from './token-projection';
import { TideComparison } from './comparison';
import { TideResults } from './results';
import { TideGuidanceMath, TideInjectionMath, TideTrainingMath, TideVerificationMath } from '../paper-figures/tide-math';

const authorNotes = ['1,2', '1,3', '4', '1,2', '1,2,*'];
const affiliations = [
  'State Key Laboratory of Novel Software Technology, Nanjing University',
  'School of Computer Science, Nanjing University',
  'School of Management, Nanjing University of Posts and Telecommunications',
  'Guodian Nanjing Automation Co., Ltd.',
];

export function TidePaper({paper}:{paper:Paper}) {
  return <PaperArticle paper={paper} authorNotes={authorNotes} affiliations={affiliations}
    poster={{ preview: '/images/tide-paper/poster.webp', compact: '/images/tide-paper/poster-800.webp', pdf: '/files/tide-neurips-2026-poster.pdf' }}
    title={<PaperTitle>{paper.title}</PaperTitle>}>

    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings.tide.method} /></h2></header>
      <p className="tide-prose"><Localized en="TIDE links generation and verification through a single intermediate latent—the array updated during diffusion sampling. A shared frequency mask specifies both where the template is written during generation and which coefficients are compared after partial inversion, while adaptive guidance across the remaining denoising steps controls how the signal propagates into the finished image." zh="TIDE 通过同一个中间潜变量（扩散采样过程中逐步更新的张量）衔接生成与核验。同一枚频率掩码在生成端指定模板的写入位置，在核验端指定部分反演后参与比对的系数；从写入步到成图之间的自适应引导，则决定信号如何沿轨迹延续至最终画面。"/></p>
      <h3 className="paper-subsection" id="learning"><Localized en="The intermediate write" zh="中间步的频域写入"/></h3>
      <p className="tide-prose" id="hyperparameters"><span id="timing-study"><Localized
        en="The injection step splits sampling into two regimes: before it, the clean and marked runs follow identical latents; after it, the sampler must carry the inserted template into the final image. Because the template and auxiliary condition are trained for a specific injection step, choosing that step directly trades early layout preservation against remaining propagation depth."
        zh="写入步将采样轨迹一分为二：此前带水印与无水印采样共享完全相同的潜变量状态，此后模型需将写入的模板延续至最终成图。由于模板与辅助条件针对特定写入步联合训练，该时刻的选择直接权衡早期构图保真与后续传播深度。" /></span></p>
      <div id="tide-tau-explorer"><TideInjectionMath/></div>
      <p className="tide-prose"><Localized en="The mask selects specific latent channels and a frequency band on the centered grid, where each complex coefficient encodes amplitude and phase across the image plane. At verification time, the detector must reproduce that exact channel and frequency indexing; any index shift changes which complex coefficients enter the distance even when the rendered image appears unchanged." zh="掩码在中心化频率网格上选定特定潜变量通道与频带，每个复系数共同编码该空间频率的幅度与相位，并经逆变换叠加至整个画面。因此核验端必须严格复现构造时的通道与频率索引：一旦索引偏移，即便成图在视觉上几乎无异，参与距离计算的复系数也会错位。" /></p>
      <p className="tide-prose"><Localized en="Because the latent itself is real-valued, its Fourier spectrum must obey Hermitian symmetry: opposite frequencies carry complex-conjugate pairs such as a + ib and a − ib so that the inverse transform remains real. The binary mask specifies only where to write, so Appendix C enforces this conjugate symmetry explicitly on both the learned template and the modified spectrum." zh="由于潜变量本身为实值张量，其傅里叶频谱必须满足共轭对称：相反频率处的系数须成共轭对（如 a + ib 与 a − ib），逆变换后才能还原为实信号。二值掩码仅规定写入位置，因此附录 C 对复数模板及写入后的频谱显式施加了这一共轭对称约束。" /></p>
      <h3 className="paper-subsection"><Localized en="Learning the template and condition" zh="模板与辅助条件的联合学习" /></h3>
      <TideTrainingMath/>
      <TokenProjection/>
      <h3 className="paper-subsection"><Localized en="Allocating the guidance budget" zh="引导预算的分配"/></h3><TideGuidanceMath/>
    </div></section>
    <section id="verification" className="tide-results tide-bound tide-evidence-results">
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings.tide.verification} /></h2></header>
      <p className="tide-prose"><Localized en="Verification starts from only two inputs: a received image and the registered configuration specifying the write step, frequency mask, and reference template. Partial inversion estimates the latent at that write step and transforms it into the frequency domain, aligning the recovered observation with the template on identical channel and frequency coordinates." zh="核验仅需两项输入：待查图像，以及载有写入步、频率掩码与参考模板的已登记配置。部分反演先估计写入步对应的潜变量，再将其变换至频域，使恢复观测与参考模板对齐到完全一致的通道与频率坐标上。" /></p>
      <p className="tide-prose" id="tide-readback-path"><Localized en="At any masked coordinate with reference value a + ib and recovered value c + id, the error is the complex-plane distance between the two points. Because two coefficients can share the same magnitude yet differ in phase, inspecting magnitudes alone can conceal a discrepancy that the verifier’s complex distance captures." zh="在掩码内的任意位置上，设参考模板值为 a + ib、反演恢复值为 c + id，其误差即两点在复平面上的距离。两个复系数即使幅度完全相同，相位仍可能不同，因此只看幅度谱会掩盖核验距离实际计入的相位差。" /></p>
      <TideVerificationMath />
      <p className="tide-prose"><Localized en="Because TIDE is a zero-bit watermark, a positive decision confirms only the presence of the registered template rather than decoding a message or author ID—and requires neither the original prompt nor the random seed." zh="TIDE 采用零比特水印，阳性判定仅确认已登记模板的存在，不解码消息或作者标识，且核验全程无需原始提示词与随机种子。"/></p>
      <p className="tide-prose"><Localized en="To see how edits affect detection, let e denote the difference between the recovered write-step spectra of a received image and an edited copy. By the triangle inequality, the shift in template distance cannot exceed the mean absolute magnitude of e inside the mask—so a marked sample sitting well below the decision threshold tolerates larger inversion perturbations than one near the boundary." zh="可以借助扰动界来理解图像编辑对检测的影响：将原图与编辑副本分别反演至写入步，记两者恢复频谱之差为 e。由三角不等式可知，模板距离的变化至多等于 e 在掩码内的平均绝对幅度，因此距离检测阈值余量越充足的带水印样本，能容纳的反演偏差也越大。" /></p>

      <p className="tide-prose"><Localized en="Figure 2 pairs each marked output with an unmarked image generated under identical prompt and seed settings to compare layout and visual detail; the verifier needs no clean reference." zh="图 2 将带水印成图与相同提示词及随机种子下的无水印成图并列，用于比对构图与细节保真度；实际核验并不需要无水印参照图。"/></p>
      <TideComparison original="/images/tide-results-original.webp" caption={paper.imageCaption} />
      <p className="tide-prose"><Localized en="Because that bound governs the recovered latent rather than pixel space, an edit such as cropping alters both the encoder input and every subsequent inversion step. A visually subtle pixel edit therefore implies no direct upper bound on e until propagated through partial inversion; the plate below shows representative transformations evaluated in the paper." zh="由于上述上界作用于反演后的潜变量而非像素空间，裁剪等操作会同时改变编码器输入及此后的每一步反演。因此，肉眼看来细微的像素改动并不能直接推出 e 的数值上界，必须经由部分反演实测其对掩码频带的影响；下图展示了论文评测的代表性编辑样本。" /></p>
      <TideResults />


      <p className="tide-prose tide-sources"><Localized en="Derivations & proofs in the manuscript" zh="论文原文推导与详证"/>{' · '}
        <a href={asset(paper.paper)+'#page=7'}><Localized en="Detection and fidelity" zh="检测与保真度分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=19'}><Localized en="Combined edits" zh="复合算子分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=21'}><Localized en="Injection timing and ablations" zh="写入时刻与机理消融"/></a>
      </p>
    </section>
  </PaperArticle>;
}
