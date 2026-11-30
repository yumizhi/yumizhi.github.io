import type { Paper } from '@/lib/content';
import { ArrowUpRight } from 'lucide-react';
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
  const [methodTitle, modelScope] = paper.title.split(' for ');
  return <PaperArticle paper={paper} authorNotes={authorNotes} affiliations={affiliations}
    poster={{ preview: '/images/tide-paper/poster.webp', pdf: '/files/tide-neurips-2026-poster.pdf' }}
    overviewFigure={paper.image && <TideComparison original={paper.image} caption={paper.imageCaption}/>}
    title={<><PaperTitle>{methodTitle}</PaperTitle> <span className="tide-title-scope">for <PaperTitle>{modelScope}</PaperTitle></span></>}>

    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="A watermark written while the image takes shape" zh="在画面成形时写下水印"/></h2></header>
      <p className="tide-prose"><Localized en="The car’s shape is already emerging when TIDE writes the watermark. The write replaces a small set of frequency coefficients in the model’s working image. It changes what the model sees on its next pass, while the prompt is still describing the same car." zh="TIDE 等跑车有了轮廓，再把水印写进模型正在处理的图像表示里。它只替换一小块频域系数。下一次去噪时，模型读到的是写入后的状态，文字里描述的还是那辆车。"/></p>
      <TideProcess/>
      <div id="guidance-comparison">
        <p className="tide-prose" id="guidance"><Localized en="Once the mark is in, the model still has details to draw. At each update, TIDE sets aside the part of the watermark update that overlaps with recent text directions. A sharp turn in those directions also reduces the weight of the part that remains. The prompt can keep shaping the scene while the watermark has some room to persist." zh="水印写进去以后，模型还要接着画。TIDE 每次都会参考前几次文本引导的方向，把水印更新里与它们重合的部分去掉。文本引导突然转向时，剩下那部分的力度也会再收一点。这样，车灯和车身这些细节仍主要由提示词引导，水印也能随去噪保留下来。"/></p>
        <p className="tide-prose"><Localized en="The pattern and its guidance are learned together. TIDE compares the marked run with its unmarked counterpart as the picture is forming and again at the end. A detection loss encourages the pattern to leave a recoverable signal in the finished file." zh="水印图样和负责维持它的引导是一起学出来的。训练时有两次对照：刚写入之后，画面是否已经走样；完成去噪后，构图是否还接近无水印的成图。与此同时，检测损失让学到的图样在成图里留下足够的信号。"/></p>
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
      <figure className="tide-overview"><img loading="lazy" width="1800" height="1383" src={asset('/images/tide-paper/overview.webp')} alt="TIDE generation, adaptive guidance and partial inversion"/>
        <figcaption><span><Localized en="The top branch learns the intermediate write. The central branch adjusts each remaining update. The bottom branch starts with the received file and inverts back to the write." zh="图 1。上方为中途写入与联合训练，中部为写入之后每一步的自适应引导。下方的验证分支从收到的文件出发，反演至写入步骤。"/></span><span className="paper-figure-actions"><a href={asset('/images/tide-paper/overview.webp')} target="_blank" rel="noreferrer"><Localized en="Full figure" zh="完整原图"/><ArrowUpRight size={13}/></a></span></figcaption>
      </figure>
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
