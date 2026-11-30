import { PaperFeature } from '../paper-feature';
import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from '../language';
import { PaperArticle } from '../paper-article';
import { PaperTitle } from '../paper-title';
import { TideComparison } from './comparison';
import { TideResults } from './results';
import { TideProcess } from './process';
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
    overviewFigure={paper.image && <TideComparison original={paper.image} caption={paper.imageCaption}/>}
    title={<PaperTitle>{paper.title}</PaperTitle>}>

    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="A watermark written while the image takes shape" zh="在画面成形时写下水印"/></h2></header>
      <p className="tide-prose"><Localized en="Once the scene has a shape, TIDE replaces a small set of Fourier coefficients in the latent. The next denoising step sees that modified latent with the original prompt." zh="等画面有了轮廓，TIDE 替换潜变量中的一小组傅里叶系数。下一步去噪用写入后的潜变量，提示词则保持不变。"/></p>
      <TideProcess/>
      <div id="guidance-comparison">
        <h3 className="paper-subsection" id="guidance"><Localized en="Keep the mark without steering the scene" zh="保留水印，少干扰构图" /></h3>
        <p className="tide-prose"><Localized en="Each update removes the watermark component that overlaps recent text guidance. Sharp turns cut its remaining weight. The training objective compares the marked and clean runs just after the write and at the end, while a detection loss rewards a recoverable signal." zh="每一步先去掉水印更新中与近期文本引导重合的分量；文本方向急转时，再降低剩余分量的权重。训练对照写入后的即时预测与最终成图，并用检测损失鼓励成图保留可读回的信号。"/></p>
      </div>
    </div></section>
    <TideResults/>
    <section id="discussion" className="tide-results tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="Scope of verification" zh="水印验证的范围"/></h2></header>
      <p className="tide-prose"><Localized en="A verifier with the generation model and the stored pattern can check whether a received image carries that mark. A match is evidence for the generator that wrote it. Image similarity is measured separately, against a clean generation with the same prompt and seed." zh="持有生成模型和水印图样的验证方，可以从收到的文件检查是否留有这枚水印。匹配为它来自该生成器提供了一份证据。画面保真度用另一组对照衡量：用相同提示词和种子，再生成一张无水印图。"/></p>
      <p className="tide-prose"><Localized en="A third party would need access to a verification service or a public verifier. Carrying a multi-bit message introduces a further problem of interference between components. The paper also leaves open how well deterministic inversion holds up when an editor deliberately optimizes against it." zh="第三方要自行核验，还需要验证服务或公开的验证器。若要把多比特消息写入一张图，多个分量之间的干扰也需要单独研究。面对专门针对反演过程设计的编辑，确定性反演还能保留多少证据，目前仍是开放问题。"/></p>
    </section>

    <section id="technical-notes" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="Architecture and equations" zh="方法原图与公式"/></h2></header>
      <PaperFeature image="/images/tide-paper/overview.webp" width={1800} height={1383}
        alt="TIDE generation, adaptive guidance and partial inversion"
        title={{ en: 'Figure 1 · TIDE architecture', zh: '图 1 · TIDE 方法框架' }}
        caption={<Localized en="Learn the intermediate write, guide the remaining updates, then invert the received image back to the write." zh="训练中途写入的水印，引导后续去噪，再从收到的图像反演至写入步骤。" />} />
      <h3 className="paper-subsection" id="learning"><Localized en="Learning the write and its condition" zh="水印与辅助条件的联合学习"/></h3>
      <TideInjectionMath/><TideTrainingMath/>
      <h3 className="paper-subsection"><Localized en="Allocating the guidance budget" zh="引导预算的分配"/></h3><TideGuidanceMath/>
      <h3 className="paper-subsection"><Localized en="The verification distance" zh="验证时的匹配距离"/></h3><TideVerificationMath/>
      <p className="tide-prose tide-sources"><Localized en="Experimental tables in the paper" zh="论文实验原表"/>{' · '}
        <a href={asset(paper.paper)+'#page=7'}><Localized en="Detection and fidelity" zh="检测与保真度"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=19'}><Localized en="Combined edits" zh="复合编辑"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=21'}><Localized en="Injection timing and ablations" zh="写入时刻与消融"/></a>
      </p>
    </div></section>
  </PaperArticle>;
}
