import { studyOpenings } from '../paper-figures/study-openings';
import { PaperFeature } from '../paper-feature';
import type { Paper } from '@/lib/content';
import { asset } from '@/lib/paths';
import { Localized } from '../language';
import { PaperArticle } from '../paper-article';
import { PaperTitle } from '../paper-title';
import { ArticlePlate } from '../article-plate';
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
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings.tide.method} /></h2></header>
      <p className="tide-prose"><Localized en="The method links generation and verification through an intermediate latent, the array the diffusion model updates during sampling. On the generation side, a frequency mask identifies where to write the template. On the verification side, the same mask identifies what to compare after partial inversion. The guidance applied between the write and the finished image determines how the inserted signal propagates." zh="生成与核验通过一个中间潜变量联系起来。潜变量是扩散模型在采样中逐步更新的数组。生成时，频率掩码指定模板写入哪些系数。核验时，对图像做部分反演，再用同一掩码选出参与比较的系数。从写入时刻到图像生成完毕，这段轨迹上的引导决定了信号如何继续传播。"/></p>
      <PaperFeature image="/images/tide-paper/overview.webp" width={1800} height={1383}
        alt="TIDE generation, adaptive guidance and partial inversion"
        title={{ en: 'Figure 1 · TIDE architecture', zh: '图 1 · TIDE 方法框架' }}
        caption={<Localized en="Learn the intermediate write, guide the remaining updates, then invert the received image back to the write." zh="训练中途写入的水印，引导后续去噪，再从收到的图像反演至写入步骤。" />} />
      <h3 className="paper-subsection" id="learning"><Localized en="The intermediate write" zh="中间步的频域写入"/></h3>
      <p className="tide-prose" id="hyperparameters"><span id="timing-study"><Localized
        en="The write time fixes two intervals. Before it, the clean and marked runs share their trajectory. After it, the model must carry the inserted signal into the final image. Moving the write later lengthens the first interval and shortens the second. The learned template and condition are trained for a particular write step."
        zh="写入时刻把轨迹分成两段。写入之前，带水印与无水印采样经过同样的状态；写入之后，模型需要把信号传到最终图像。写得越晚，前一段越长，后一段越短。模板和辅助条件也在选定的写入步上共同训练。" /></span></p>
      <div id="tide-tau-explorer"><TideInjectionMath/></div>
      <p className="tide-prose"><Localized en="The mask selects channels and a band on the centered frequency grid. A coefficient specifies amplitude and phase at a spatial frequency. The inverse transform combines these contributions across the image plane. The verifier therefore needs to reproduce the channel and frequency indexing used at construction. A displacement in that indexing changes which complex coefficients enter the distance, even if the displayed image looks similar." zh="掩码规定了潜变量通道和中心化频率坐标上的一条环带。一个复系数描述某个空间频率的幅度与相位，逆变换再把各频率的贡献叠加到空间平面。核验者必须重现构建模板时的通道和频率索引。索引发生偏移，距离计算所比较的复系数就会改变，即使两张图看上去很接近。" /></p>
      <p className="tide-prose"><Localized en="There is also a constraint on the values written. A real-valued latent has conjugate Fourier pairs: the coefficient at the opposite frequency is the complex conjugate. A pair with values a + ib and a − ib contributes a real signal after inversion. Appendix C imposes this symmetry on the complex template and the resulting spectrum. The binary mask alone only tells the algorithm where to write." zh="写入值还要满足一个结构约束。实值潜变量的频谱成共轭对：相反频率处的系数互为复共轭。例如 a + ib 与 a − ib 这一对，经逆变换叠加为实信号。论文附录 C 对复数模板和写入后的频谱施加这种对称性。二值掩码只给出位置，本身无法约束复系数的相位关系。" /></p>
      <h3 className="paper-subsection"><Localized en="Learning the template and condition" zh="模板与辅助条件的联合学习" /></h3>
      <TideTrainingMath/>
      <TokenProjection/>
      <h3 className="paper-subsection"><Localized en="Allocating the guidance budget" zh="引导预算的分配"/></h3><TideGuidanceMath/>
    </div></section>
    <section id="verification" className="tide-results tide-bound tide-evidence-results">
      <header className="tide-chapter-head"><h2><Localized {...studyOpenings.tide.verification} /></h2></header>
      <p className="tide-prose"><Localized en="At verification time the available objects are a received image and the registered watermark configuration. The image supplies the observation. The configuration supplies the write step, mask and reference coefficients. Partial inversion estimates a latent at that step. Only after transforming this latent does the verifier have two arrays indexed by the same channel and frequency coordinates." zh="核验开始时，手里有待查图像和已登记的水印配置。图像提供观测，配置提供写入步、掩码以及作为参照的模板系数。部分反演先估计写入步对应的潜变量，对它做傅里叶变换后，观测与模板才成为两份能按相同通道、相同频率坐标逐项对照的数组。" /></p>
      <ArticlePlate kind="readback" id="tide-readback-path" />
      <p className="tide-prose"><Localized en="Take one selected position whose reference coefficient is a + ib and whose recovered value is c + id. Its contribution is the length of the difference in the complex plane. Two coefficients can have equal magnitude and different phase, so equally bright cells in the illustration need not match. The mask decides which positions enter this calculation. The template supplies the value expected at each one." zh="取掩码内一个位置，设模板值为 a + ib，恢复值为 c + id。这个位置贡献的误差，是两个点在复平面上的距离。两个系数可以有相同的幅度和不同的相位，因此示意图中同样明亮的两格也可能有误差。掩码负责选位置，模板则给出每个位置所期望的复数值。" /></p>
      <TideVerificationMath />
      <p className="tide-prose"><Localized en="A positive decision indicates the presence of the registered template. This is a zero-bit watermark: the test recovers no message or author identifier. The original prompt and seed are unnecessary for verification." zh="检测结果为阳性，表示恢复的信号与登记的模板相符。TIDE 使用零比特水印，核验只判断模板是否存在。原始提示词和随机种子无需随图像交付。"/></p>
      <p className="tide-prose"><Localized en="A useful way to read this distance is to consider a received image and an edited copy. Let e be the difference between their recovered spectra at the write step. By the triangle inequality, the change in the template distance is bounded by the mean absolute size of e inside the mask. Thus a marked sample with a large gap below the threshold has more room for inversion error than one sitting near the threshold." zh="可以用一个扰动界来理解这项距离。取同一张图在编辑前后的两个版本，分别反演到写入步，记所得频谱之差为 e。由三角不等式，到模板的距离变化至多是 e 在掩码内的平均绝对值。因此，两张图即使编辑前都能检出，距离阈值余量较大的那张，也能容纳更大的反演偏差。" /></p>

      <p className="tide-prose"><Localized en="Figure 2 pairs images generated from the same seed and prompt. The unmarked generation is the reference for comparing layout and detail. The verifier does not need that partner." zh="图 2 将同一种子、同一提示词生成的图像并排展示。无水印图像提供构图与细节的参照。实际核验时不需要这张对照图。"/></p>
      {paper.image && <TideComparison original={paper.image} caption={paper.imageCaption} />}
      <p className="tide-prose"><Localized en="This bound concerns the recovered latent. A crop, for example, changes the input to the encoder and every subsequent inversion step. Its effect on the masked spectrum must be measured after that path. A small-looking edit in pixels alone supplies no numerical upper bound on e. The qualitative plate below shows the kinds of inputs the verifier may encounter." zh="这个界涉及的是恢复后的潜变量。以裁剪为例，它改变了编码器的输入，差异还会经过后面的每一步反演，直至传到掩码所选的频带。肉眼看到的像素变化很小，并不能直接给出 e 的数值上界。下方原图对照展示了核验者实际可能面对的输入。" /></p>
      <TideResults />


      <p className="tide-prose tide-sources"><Localized en="Derivations & proofs in the manuscript" zh="论文原文推导与详证"/>{' · '}
        <a href={asset(paper.paper)+'#page=7'}><Localized en="Detection and fidelity" zh="检测与保真度分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=19'}><Localized en="Combined edits" zh="复合算子分析"/></a>{' · '}
        <a href={asset(paper.paper)+'#page=21'}><Localized en="Injection timing and ablations" zh="写入时刻与机理消融"/></a>
      </p>
    </section>
  </PaperArticle>;
}
