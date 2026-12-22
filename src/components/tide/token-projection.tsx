import { asset } from '@/lib/paths';
import { Localized as T } from '../language';

const readings = [
  ['SD 1.5', 'domain niss niss parent parent … jad…'],
  ['SD 2.0', 'lect respective ukip salsa citrus … roses…'],
  ['SD 2.1', 'lect broom graded commodity citrus roses roses uil'],
];

export function TokenProjection() {
  return <div id="trajectory-figure" className="token-projection">
    <h4 id="token-projection"><T en="Reading the learned condition through the vocabulary" zh="把学到的辅助条件投影到词表"/></h4>
    <p className="tide-prose"><T en="Even for an empty prompt, the text encoder produces a baseline conditioning vector; TIDE learns its auxiliary watermark condition by optimizing a separate set of continuous coordinates. Projecting each learned embedding to its nearest vocabulary tokens under that backbone’s own tokenizer inspects whether the learned signal corresponds to natural-language concepts."
      zh="即使提示词为空，文本编码器也会输出一组基准条件向量，而 TIDE 在训练中直接优化另一组连续坐标作为辅助水印条件。将学到的条件向量投影至各模型词表的最近词元，可以检验这一连续表示是否对应任何自然语言概念。"/></p>
    <figure>
    <table aria-labelledby="token-projection"><thead><tr>
      <th scope="col"><T en="Model" zh="模型"/></th>
      <th scope="col"><T en="Nearest vocabulary fragments" zh="最近的词元片段"/></th>
    </tr></thead><tbody>{readings.map(([model, tokens]) =>
      <tr key={model}><th scope="row">{model}</th><td lang="en">{tokens}</td></tr>)}</tbody></table>
    <figcaption><T en="Nearest vocabulary fragments for each backbone. The ellipses follow the manuscript." zh="各模型在自身词表中找到的最近邻片段，省略处沿用原文。"/>{' '}
      <a href={asset('/files/tide-neurips-2026.pdf') + '#page=17'}><T en="Appendix D.1, Table 4" zh="附录 D.1，表 4"/></a>
    </figcaption>
    </figure>
    <p className="tide-prose"><T en="Across all three backbones, the learned condition stays close to the empty-prompt representation and maps only loosely to scattered fragments such as “parent” and “roses.” The projection provides a qualitative diagnostic; during generation, the diffusion model consumes the continuous learned vectors directly."
      zh="在三个骨干模型上，学到的辅助条件整体仍贴近空提示词表示，逐位置检索仅弱匹配到 “parent”、“roses” 等零散词元片段。词表投影仅作定性诊断之用；实际生成时，扩散模型直接输入训练得到的连续向量。"/></p>
  </div>;
}
