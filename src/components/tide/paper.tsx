import { PaperFeature } from '../paper-feature';
import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from '../language';
import { PaperArticle } from '../paper-article';
import { PaperTitle } from '../paper-title';
import { TideComparison } from './comparison';
import { TideResults } from './results';
import { TideProcess } from './process';
import { TideTauTradeoffExplorer } from '../pedagogical-schematics';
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
    poster={{ preview: '/images/tide-paper/poster.webp', pdf: '/files/tide-neurips-2026-poster.pdf' }}
    title={<PaperTitle>{paper.title}</PaperTitle>}>

    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="Method & Formulation" zh="方法与公式"/></h2></header>
      <p className="tide-prose"><Localized en="Once the scene has a shape, TIDE replaces a small set of Fourier coefficients in the latent. The next denoising step sees that modified latent with the original prompt." zh="等画面有了轮廓，TIDE 替换潜变量中的一小组傅里叶系数。下一步去噪用写入后的潜变量，提示词则保持不变。"/></p>
      <TideProcess/>
      <h3 className="paper-subsection" id="learning"><Localized en="Learning the write and its condition" zh="水印与辅助条件的联合学习"/></h3>
      <TideInjectionMath/>
      <PaperFeature image="/images/tide-paper/overview.webp" width={1800} height={1383}
        alt="TIDE generation, adaptive guidance and partial inversion"
        title={{ en: 'Figure 1 · TIDE architecture', zh: '图 1 · TIDE 方法框架' }}
        caption={<Localized en="Learn the intermediate write, guide the remaining updates, then invert the received image back to the write." zh="训练中途写入的水印，引导后续去噪，再从收到的图像反演至写入步骤。" />} />
      <TideTrainingMath/>
      <h3 className="paper-subsection"><Localized en="Allocating the guidance budget" zh="引导预算的分配"/></h3><TideGuidanceMath/>
      <h3 className="paper-subsection" id="hyperparameters"><Localized en="Hyperparameter & Timing Analysis: Why Inject at Step τ ≈ 0.7T?" zh="超参设置与定量直觉：为什么写入时刻 τ 与指数曲率衰减缺一不可？"/></h3>
      <p className="tide-prose"><Localized
        en="A natural question when reading TIDE’s formulation is how sensitive the method is to the injection step τ (out of T = 50 DDIM steps) and why the budget rule multiplies an exponential curvature factor exp(−κ_t) rather than a simple linear weight. Just as noise schedules in DDPM reflect the transition from global structure to fine pixel detail, step τ sits on a clear physical phase boundary in the spatial frequency spectrum."
        zh="读到这里，一个最值得追问的超参问题是：在总步数 T = 50 的采样轨迹中，注入步 τ 究竟应该选在哪里？为什么预算公式里对轨迹曲率 κ_t 要采用指数衰减项 exp(−κ_t) 而非简单的线性折减？其实这两个问题背后对应着同一个潜空间几何事实。"
      /></p>
      <TideTauTradeoffExplorer />
      <p className="tide-prose"><Localized
        en="Specifically, during steps 50 → 36, the signal-to-noise ratio ᾱ_t / (1 − ᾱ_t) crosses unity at low spatial frequencies first: object count, camera azimuth, and foreground-background separation crystallize here. Injecting at τ = 35 means those low-frequency anchors are already baked into (1 − M) ⊙ Z_τ, while 35 remaining U-Net evaluations propagate the mid-band ring M ⊙ W across multiscale self-attention and convolution layers so cropping or JPEG quantization cannot erase it. Meanwhile, whenever consecutive text residuals turn sharply (high κ_t = 1 − cos(Δ_t^txt, Δ_{t+1}^txt)), the prompt manifold has high local curvature—meaning a linear tangent plane B_t is only accurate over a short radius. Exponential damping exp(−κ_t) rapidly pulls back watermark step length right around semantic corners, preventing off-manifold overshoot before restoring full orthogonal guidance on straight segments."
        zh="从信噪比演化来看，在第 50 步至第 36 步期间，低频空间分量的信噪比率先跨过临界点，主体数量、镜头方位角与前景背景分割在此刻定型；选在 τ = 35 介入，意味着低频构图已被安全锁定在掩码外的 (1 − M) ⊙ Z_τ 中，同时剩余的 35 次 U-Net 多尺度自注意力与卷积迭代又足以把中频水印环深度编织进局部几何结构，使其无惧裁剪与 JPEG 量化。至于指数曲率项 exp(−κ_t)，它解决的是“切平面近似半径”问题：子空间 B_t 本质上是用最近几步的文本残差对高度非线性的生成流形做局部线性切空间近似；当相邻两步文本方向夹角剧烈变化（κ_t 增大）时，说明轨迹正处于语义急转弯处，线性切平面的有效半径急剧缩小——指数衰减能在急弯处果断收束水印步长以防冲出流形，待轨迹重归平直后再平滑恢复正交引导强度。"
      /></p>
    </div></section>
    <section id="verification" className="tide-results tide-bound tide-evidence-results">
      <header className="tide-chapter-head"><h2><Localized en="Empirical Verification & Scope" zh="实验验证与适用范围" /></h2></header>
      {paper.image && <TideComparison original={paper.image} caption={paper.imageCaption} />}
      <h3 className="paper-subsection"><Localized en="The verification distance" zh="验证时的匹配距离" /></h3>
      <TideVerificationMath />
      <TideResults />
      <h3 className="paper-subsection"><Localized en="Scope of verification" zh="理论与系统验证边界" /></h3>
      <p className="tide-prose"><Localized en="From an information-theoretic perspective, a zero-bit spectral watermark tests a binary hypothesis on the trajectory’s step-τ origin: a verifier holding the generator weights and the conjugate-symmetric template (W, M) can establish whether a received image x' was synthesized along a trajectory constrained by that mid-trajectory frequency ring. Visual fidelity and layout preservation are orthogonal properties evaluated by comparing matched trajectories generated from identical initial noise draws z_T and prompt conditions." zh="从信息论与假设检验视角来看，零比特频域水印本质上是在检验一条生成轨迹在第 τ 步的频谱起源假设：持有生成模型权重与共轭对称模板 (W, M) 的验证方，可以通过部分反演判定待检图像 x' 是否诞生于受该中段频域环约束的采样轨迹。画面视觉保真度与宏观构图一致性则是与之正交的另一重性质，通过固定完全相同的初始高斯噪声采样 z_T 与文本条件做同源轨迹对照加以刻画。"/></p>
      <p className="tide-prose"><Localized en="Three theoretical boundaries remain open for future study. First, third-party verification without exposing raw generator weights requires either a remote attestation endpoint or a distilled public inversion surrogate. Second, extending a single annular template W to carry multi-bit payloads requires packing orthogonal codewords into disjoint radial or angular sub-rings without inducing cross-channel phase interference during τ → 0 guidance. Third, analyzing the game-theoretic equilibrium when an adaptive adversary optimizes perturbations specifically against the partial ODE inversion operator ℐ_τ(·; ∅) defines a natural next question." zh="在方法论边界上，仍有三项开放的理论方向值得深入探讨。其一，在不公开完整生成模型权重的前提下实现第三方独立核验，需要引入远程可信证明接口或蒸馏出的轻量化公开反演代理网络；其二，将单比特存在性检验拓展为多比特信息载荷编码，需要在环形频带内划分正交的径向或角向子环码本，并克服多分量在 τ → 0 引导过程中的交叉相位串扰；其三，当自适应攻击者专门针对确定性部分反演算子 ℐ_τ(·; ∅) 的雅可比结构构造白盒反演对抗扰动时，如何刻画其博弈均衡边界，同样是极具价值的后续课题。"/></p>
      <p className="tide-prose tide-sources"><Localized en="Derivations & proofs in the manuscript" zh="论文原文推导与详证"/>{' · '}
        <a href={asset(paper.paper)+'#page=7'}><Localized en="Detection and fidelity" zh="检测与保真度分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=19'}><Localized en="Combined edits" zh="复合算子分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=21'}><Localized en="Injection timing and ablations" zh="写入时刻与机理消融"/></a>
      </p>
    </section>
  </PaperArticle>;
}
