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
    <p className="tide-prose"><T en="The text encoder supplies a reference point even when the prompt is empty. TIDE learns a second condition by adjusting its coordinates during training. To see whether those coordinates resemble words, the authors looked up the closest vocabulary tokens separately for each backbone."
      zh="即使提示词为空，文本编码器也会给出一个条件向量。TIDE 在训练中直接调整另一组坐标，得到辅助水印条件。为了看这些坐标是否接近某些词，作者为每个模型使用它自己配套的编码器和词表，找出与学到的表示最接近的词元。"/></p>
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
    <p className="tide-prose"><T en="The learned condition remains close to the empty-prompt representation as a whole. Looking up individual positions yields fragments such as “parent” and “roses”, with only weak matches to the vocabulary. The fragments give a reader a way to inspect the condition. During generation the model receives the learned vectors directly."
      zh="从整体上看，学到的辅助条件仍靠近空提示词的表示。逐位置查找时能得到 parent、roses 等片段，但这些位置与最近词元的匹配也很弱。读者可以借词表观察这个条件，大致了解它与自然语言的关系。生成时，模型直接使用训练得到的连续向量。"/></p>
  </div>;
}
