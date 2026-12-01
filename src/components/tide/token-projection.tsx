import { asset } from '@/lib/paths';
import { Localized as T } from '../language';

const readings = [
  ['SD 1.5', '0.9545', 'domain niss niss parent parent … jad…'],
  ['SD 2.0', '0.9135', 'lect respective ukip salsa citrus … roses…'],
  ['SD 2.1', '0.9337', 'lect broom graded commodity citrus roses roses uil'],
];

export function TokenProjection() {
  return <figure id="trajectory-figure" className="token-projection">
    <h4 id="token-projection"><T en="Reading the learned condition through the vocabulary" zh="把学到的辅助条件投影到词表"/></h4>
    <p className="tide-prose"><T en="The text encoder supplies a reference point even when the prompt is empty. TIDE learns a second condition by adjusting its coordinates during training. To see whether those coordinates resemble words, the authors looked up the closest vocabulary tokens separately for each backbone."
      zh="即使提示词为空，文本编码器也会给出一个条件向量。TIDE 在训练中直接调整另一组坐标，得到辅助水印条件。为了看这些坐标是否接近某些词，作者为每个模型使用它自己配套的编码器和词表，找出与学到的表示最接近的词元。"/></p>
    <table aria-labelledby="token-projection"><thead><tr>
      <th scope="col"><T en="Model" zh="模型"/></th>
      <th scope="col"><T en="Cosine to empty prompt" zh="与空提示条件的余弦相似度"/></th>
      <th scope="col"><T en="Nearest vocabulary fragments" zh="最近的词元片段"/></th>
    </tr></thead><tbody>{readings.map(([model, cosine, tokens]) =>
      <tr key={model}><th scope="row">{model}</th><td>{cosine}</td><td lang="en">{tokens}</td></tr>)}</tbody></table>
    <figcaption><T en="The learned conditions lie close to their corresponding empty-prompt vectors. Words such as “parent” and “roses” repeat in the projection, but even the closest individual token has low similarity (at most 0.1611). Reading the fragments as an instruction would give them a meaning the projection cannot establish. During sampling, the model uses the continuous condition itself."
      zh="三种模型学到的条件都接近各自的空提示条件。投影中出现了重复的 parent 和 roses，但即使是最接近的单个词元，相似度也至多为 0.1611。这些片段难以连成有依据的指令。实际采样时，送入模型的是连续条件本身。"/>{' '}
      <a href={asset('/files/tide-neurips-2026.pdf') + '#page=17'}><T en="Appendix D.1, Table 4" zh="附录 D.1，表 4"/></a>
    </figcaption>
  </figure>;
}
