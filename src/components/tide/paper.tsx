import { PaperFeature } from '../paper-feature';
import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from '../language';
import { PaperArticle } from '../paper-article';
import { PaperTitle } from '../paper-title';
import { TideVerificationPath } from './verification-path';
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
    poster={{ preview: '/images/tide-paper/poster.webp', pdf: '/files/tide-neurips-2026-poster.pdf' }}
    title={<PaperTitle>{paper.title}</PaperTitle>}>

    <section id="method" className="tide-method-band"><div className="tide-bound">
      <header className="tide-chapter-head"><h2><Localized en="Method & Formulation" zh="方法与公式"/></h2></header>
      <p className="tide-prose"><Localized en="Once the scene has a shape, TIDE replaces a small set of Fourier coefficients in the latent. The next denoising step sees that modified latent with the original prompt." zh="等画面有了轮廓，TIDE 替换潜变量中的一小组傅里叶系数。下一步去噪用写入后的潜变量，提示词则保持不变。"/></p>
      <h3 className="paper-subsection" id="learning"><Localized en="Learning the write and its condition" zh="水印与辅助条件的联合学习"/></h3>
      <p className="tide-prose" id="hyperparameters"><span id="timing-study"><Localized
        en="The write time fixes two intervals. Before it, the clean and marked runs share their trajectory. After it, the model must carry the inserted signal into the final image. Moving the write later lengthens the first interval and shortens the second. The learned template and condition are trained for a particular write step."
        zh="写入时刻把轨迹分成两段。写入之前，带水印与无水印采样经过同样的状态；写入之后，模型需要把信号传到最终图像。写得越晚，前一段越长，后一段越短。模板和辅助条件也在选定的写入步上共同训练。" /></span></p>
      <div id="tide-tau-explorer"><TideInjectionMath/></div>
      <PaperFeature image="/images/tide-paper/overview.webp" width={1800} height={1383}
        alt="TIDE generation, adaptive guidance and partial inversion"
        title={{ en: 'Figure 1 · TIDE architecture', zh: '图 1 · TIDE 方法框架' }}
        caption={<Localized en="Learn the intermediate write, guide the remaining updates, then invert the received image back to the write." zh="训练中途写入的水印，引导后续去噪，再从收到的图像反演至写入步骤。" />} />
      <h3 className="paper-subsection"><Localized en="Constructing a real-valued latent" zh="频谱写入后怎样得到实值潜变量" /></h3>
      <p className="tide-prose"><Localized en="The mask selects channels and a band on the centered frequency grid. A coefficient specifies amplitude and phase at a spatial frequency. The inverse transform combines these contributions across the image plane. The verifier therefore needs to reproduce the channel and frequency indexing used at construction. A displacement in that indexing changes which complex coefficients enter the distance, even if the displayed image looks similar." zh="掩码规定了潜变量通道和中心化频率坐标上的一条环带。一个复系数描述某个空间频率的幅度与相位，逆变换再把各频率的贡献叠加到空间平面。核验者必须重现构建模板时的通道和频率索引。索引发生偏移，距离计算所比较的复系数就会改变，即使两张图看上去很接近。" /></p>
      <p className="tide-prose"><Localized en="There is also a constraint on the values written. A real-valued latent has conjugate Fourier pairs: the coefficient at the opposite frequency is the complex conjugate. A pair with values a + ib and a − ib contributes a real signal after inversion. Appendix C imposes this symmetry on the complex template and the resulting spectrum. The binary mask alone only tells the algorithm where to write." zh="写入值还要满足一个结构约束。实值潜变量的频谱成共轭对：相反频率处的系数互为复共轭。例如 a + ib 与 a − ib 这一对，经逆变换叠加为实信号。论文附录 C 对复数模板和写入后的频谱施加这种对称性。二值掩码只给出位置，本身无法约束复系数的相位关系。" /></p>
      <h3 className="paper-subsection"><Localized en="Training two quantities on a frozen generator" zh="冻结生成器后，两个学习量各自负责什么" /></h3>
      <TideTrainingMath/>
      <TokenProjection/>
      <h3 className="paper-subsection"><Localized en="Allocating the guidance budget" zh="引导预算的分配"/></h3><TideGuidanceMath/>
    </div></section>
    <section id="verification" className="tide-results tide-bound tide-evidence-results">
      <header className="tide-chapter-head"><h2><Localized en="Interpretation & scope" zh="解读与适用范围" /></h2></header>
      <h3 className="paper-subsection"><Localized en="The verification distance" zh="验证时的匹配距离" /></h3>
      <TideVerificationPath />
      <TideVerificationMath />
      <p className="tide-prose"><Localized en="A useful way to read this distance is to consider a received image and an edited copy. Let e be the difference between their recovered spectra at the write step. By the triangle inequality, the change in the template distance is bounded by the mean absolute size of e inside the mask. Thus a marked sample with a large gap below the threshold has more room for inversion error than one sitting near the threshold." zh="可以用一个扰动界来理解这项距离。取同一张图在编辑前后的两个版本，分别反演到写入步，记所得频谱之差为 e。由三角不等式，到模板的距离变化至多是 e 在掩码内的平均绝对值。因此，两张图即使编辑前都能检出，距离阈值余量较大的那张，也能容纳更大的反演偏差。" /></p>
      <p className="tide-prose"><Localized en="This bound concerns the recovered latent. A crop, for example, changes the input to the encoder and every subsequent inversion step. Its effect on the masked spectrum must be measured after that path. A small-looking edit in pixels alone supplies no numerical upper bound on e. The qualitative plate below shows the kinds of inputs the verifier may encounter." zh="这个界涉及的是恢复后的潜变量。以裁剪为例，它改变了编码器的输入，差异还会经过后面的每一步反演，直至传到掩码所选的频带。肉眼看到的像素变化很小，并不能直接给出 e 的数值上界。下方原图对照展示了核验者实际可能面对的输入。" /></p>

      <p className="tide-prose"><Localized en="Figure 2 pairs images generated from the same seed and prompt. The unmarked generation is the reference for comparing layout and detail. The verifier does not need that partner." zh="图 2 将同一种子、同一提示词生成的图像并排展示。无水印图像提供构图与细节的参照。实际核验时不需要这张对照图。"/></p>
      {paper.image && <TideComparison original={paper.image} caption={paper.imageCaption} />}
      <TideResults />
      <h3 className="paper-subsection"><Localized en="Scope of verification" zh="理论与系统验证边界" /></h3>
      <p className="tide-prose"><Localized en="This is a zero-bit detector. It compares the recovered band to the template and reports whether the distance falls below a calibrated threshold. The original prompt and seed are unnecessary for this test. A positive result supports the presence of this mark. Identifying an individual author or decoding a message would require additional information." zh="这是零比特检测。核验者在给定掩码内比较恢复频谱与模板，根据事先标定的阈值判断水印是否存在。核验不需要原始提示词和种子。阳性结果支持这类水印存在；识别具体作者或读出一条消息，还需要额外信息。"/></p>

      <p className="tide-prose tide-sources"><Localized en="Derivations & proofs in the manuscript" zh="论文原文推导与详证"/>{' · '}
        <a href={asset(paper.paper)+'#page=7'}><Localized en="Detection and fidelity" zh="检测与保真度分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=19'}><Localized en="Combined edits" zh="复合算子分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=21'}><Localized en="Injection timing and ablations" zh="写入时刻与机理消融"/></a>
      </p>
    </section>
  </PaperArticle>;
}
