import { Localized } from '../language';
import { PaperEquation } from './paper-equation';
import './evidence-figure.css';
import './worked-figures.css';

const tex = String.raw;

export function SamTaskMath() {
  return <>
    <PaperEquation number="2–3" math={tex`\begin{aligned}
      G_{i,j}&=\sum_{s\in S_i}w_s\nabla_x\mathcal L_s(x_{i,j}) \\
      x_{i,j+1}&=x_{i,j}+\alpha\,\operatorname{sign}(G_{i,j})
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Each support model supplies a gradient with respect to the same current image. At an entry where two models disagree, their weighted sum reduces the contribution of the conflicting directions. The sign is taken after that sum. When all the gradients at an entry share a sign, the weighted sum retains that sign. The calculation updates the image while keeping the classifiers fixed."
      zh="每个支持模型都对同一张当前图像求输入梯度。在某个位置上，如果两种模型的梯度方向相反，加权和会抵消一部分，再对这个和取符号。在方向一致的位置，更新就沿共同方向走。这一步始终在改图像，分类器及其训练得到的参数保持冻结。"
    /></p>
    <p className="tide-prose"><Localized
      en="After K support updates the query model evaluates the proposal xᵢ,ₖ. Its gradient is applied at the saved task input xᵢ. The resulting candidate vᵢ is projected to the pixel budget before the next task begins."
          zh="经过 K 次支持组更新，查询模型在提案 xᵢ,ₖ 处计算梯度。该梯度作用于保留的本轮初始图像 xᵢ，所得候选图 vᵢ 经稀疏投影后进入下一轮。"
    /></p>
    <PaperEquation number="5, Alg. 1" math={tex`\begin{aligned}
      q_i &= \nabla_x\mathcal L_{q}(x_{i,K}) \\
      v_i &= x_i + \beta\,\operatorname{sign}(q_i) \\
      x_{i+1} &= \mathcal P(v_i)
    \end{aligned}`} />

  </>;
}

export function SamProjectionMath() {
  return <>
    <h3 className="paper-subsection"><Localized en="Projection onto the pixel budget" zh="按像素预算投影" /></h3>
    <p className="tide-prose"><Localized
      en="The outer update can affect pixels outside the previous support. Projection bounds each channel’s change and retains at most k spatial positions. A location counts once toward the budget whether one, two or all three colour channels change."
          zh="外层更新可以作用于上一轮掩码以外的像素。投影限制每个通道的改动幅度，并最多保留 k 个空间位置。一个位置无论改动了一个、两个还是三个颜色通道，都只占一个像素名额。"
    /></p>
    <PaperEquation number="7" math={tex`\begin{aligned}
      \min_z\;&\Vert v-z\Vert_F^2 \\
      \text{s.t. }&|z_{ij}-x_{ij}|\le\epsilon, \\
      &\#\{i:z_{i,:}\ne x_{i,:}\}\le k
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="The objective measures squared distance to the dense proposal v. The bounds are measured relative to the original image x. At a retained pixel, a channel within its permitted interval keeps its proposed value. A channel outside the interval is clipped to the nearest endpoint."
          zh="目标函数衡量稀疏解与稠密提案 v 的平方距离，两项约束以原图 x 为基准。在保留的位置上，位于允许区间内的通道沿用候选值；超出区间的通道裁剪到最近的端点。"
    /></p>
    <PaperEquation number="9–10" math={tex`\begin{aligned}
      d_{ij} &= v_{ij}-x_{ij} \\
      \bar d_{ij} &= \operatorname{clip}_{[-\epsilon,\epsilon]}(d_{ij}) \\
      S_i &= \sum_{j\in\{R,G,B\}}\!
        \left[d_{ij}^{\,2}-(d_{ij}-\bar d_{ij})^2\right]
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Dropping a position incurs the squared magnitude of its proposed RGB change. Keeping the clipped position incurs only the squared excess above the permitted amplitudes. Their difference Sᵢ is the reduction in projection error obtained by retaining that pixel. The objective adds over positions, so the k largest savings minimize the total error at that budget."
          zh="舍弃一个位置时，其误差为三个通道候选改动量的平方和。保留并裁剪该位置时，误差仅来自各通道超出允许幅度的部分。两种误差之差 Sᵢ 是保留该位置带来的误差减少量。目标函数可按空间位置求和，故在给定预算下，选取 Sᵢ 最大的 k 个位置使投影误差最小。"
    /></p>
    <p className="tide-prose"><Localized
      en="In the example, A saves 2aε − ε² and B saves 3ε². For the displayed interval, the latter is larger. This criterion ranks positions by distance to the candidate. Transfer performance is evaluated separately on independent classifiers."
          zh="示例中，保留 A 可减少 2aε − ε² 的误差，保留 B 可减少 3ε²。在图示区间内，后者较大。这一排序由到候选图的距离决定；图像的迁移性能另由独立分类器评估。"
    /></p>
  </>;
}
