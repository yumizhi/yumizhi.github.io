import { PaperFeature } from '../paper-feature';
import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from '../language';
import { PaperArticle } from '../paper-article';
import { PaperTitle } from '../paper-title';
import { TideComparison } from './comparison';
import { TideResults } from './results';
import { TideProcess } from './process';
import { TimingStudy } from './timing-study';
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
      <h3 className="paper-subsection" id="hyperparameters"><Localized en="How late can the write move?" zh="写入还能往后移多少步？"/></h3>
      <p className="tide-prose"><Localized en="Table 3 changes one decision at inference time. The template and auxiliary condition were trained at sampling step 35. The authors reuse that pair at five positions in a 50-step run. Here the step number counts forward from the start of sampling." zh="表 3 在推理时只改变写入位置。模板和辅助条件都在采样第 35 步训练，随后固定两者，分别在 50 步采样中的五个位置写入。这里的步数从采样开始向后计数。"/></p>
      <TimingStudy />
      <p className="tide-prose"><Localized en="The average hides where the late write fails. Moving from step 35 to 45 takes rotation from 96.4% to 27.1%, while JPEG goes from 98.3% to 93.0%. A threshold suitable for unmarked images therefore exposes quite different losses of sensitivity under the two edits. Retraining a separate template at step 45 would answer a different question." zh="平均数掩盖了不同编辑之间的差异。从第 35 步移到第 45 步，旋转后的检出率从 96.4% 降到 27.1%，JPEG 后则从 98.3% 降到 93.0%。在同一误报率要求下，两类编辑对晚写入信号的影响相差很大。若为第 45 步单独训练模板，考察的就是另一个问题。"/></p>
    </div></section>
    <section id="verification" className="tide-results tide-bound tide-evidence-results">
      <header className="tide-chapter-head"><h2><Localized en="Empirical Verification & Scope" zh="实验验证与适用范围" /></h2></header>
      {paper.image && <TideComparison original={paper.image} caption={paper.imageCaption} />}
      <h3 className="paper-subsection"><Localized en="The verification distance" zh="验证时的匹配距离" /></h3>
      <TideVerificationMath />
      <TideResults />
      <h3 className="paper-subsection"><Localized en="Scope of verification" zh="理论与系统验证边界" /></h3>
      <p className="tide-prose"><Localized en="The detector answers a zero-bit question. Given the model, template and mask, is the recovered band close enough to the template at the chosen threshold? The original prompt and seed are unnecessary for this test. A positive result supports the presence of this mark. Identifying an individual author or decoding a message would require additional information." zh="检测器回答一个零比特问题：给定模型、模板和掩码，恢复频带与模板的距离是否落在阈值内？核验不需要原始提示词和种子。阳性结果支持这类水印存在；识别具体作者或读出一条消息，还需要额外信息。"/></p>
      <p className="tide-prose"><Localized en="Visual fidelity answers a separate experimental question. To isolate changes introduced by watermarking, the paper pairs images generated from the same seed and prompt. This pairing matters for the comparison in Figure 2 even though the verifier never sees its unmarked partner." zh="画质评估考察的是另一个问题。论文将同一种子、同一提示词生成的图像配对，以分辨加水印引入了哪些变化。图 2 的比较依赖这种配对，而核验者实际检测时看不到那张无水印对照图。"/></p>
      <p className="tide-prose tide-sources"><Localized en="Derivations & proofs in the manuscript" zh="论文原文推导与详证"/>{' · '}
        <a href={asset(paper.paper)+'#page=7'}><Localized en="Detection and fidelity" zh="检测与保真度分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=19'}><Localized en="Combined edits" zh="复合算子分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=21'}><Localized en="Injection timing and ablations" zh="写入时刻与机理消融"/></a>
      </p>
    </section>
  </PaperArticle>;
}
