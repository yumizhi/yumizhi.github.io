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
      en="Each support classifier evaluates its input gradient at the current image while all model weights stay frozen. Taking the sign only after forming the weighted sum suppresses coordinates where support models disagree and reinforces directions where they align."
      zh="各支持分类器在参数冻结的情况下分别对当前图像求输入梯度。先作加权求和再取符号，能够抵消模型间方向冲突的坐标，并沿共识方向推进更新。"
    /></p>
    <p className="tide-prose"><Localized
      en="After K inner support steps, the query classifier differentiates its loss at the proposal xᵢ,ₖ; applying that sign step back at the saved input xᵢ produces a dense candidate vᵢ, which is projected onto the pixel budget before the next episode."
      zh="经过 K 次内层支持更新后，查询模型在提案 xᵢ,ₖ 处求损失梯度；将该符号步长施加回本轮保留起点 xᵢ 得到稠密候选 vᵢ，再经稀疏投影满足像素预算后进入下一轮任务。"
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
    <p className="tide-prose"><Localized
      en="Because the outer update can alter pixels outside the previous support, projection clips every channel to ±ε and retains at most k spatial locations, counting each pixel once whether one, two, or all three color channels change."
      zh="由于外层更新可能波及上一轮支撑集以外的像素，投影会将各通道改动截断至 ±ε，并最多保留 k 个空间位置；无论同一位置改动了一个、两个还是全部三个颜色通道，均仅占一个像素名额。"
    /></p>
    <PaperEquation number="7" math={tex`\begin{aligned}
      \min_z\;&\Vert v-z\Vert_F^2 \\
      \text{s.t. }&|z_{ij}-x_{ij}|\le\epsilon, \\
      &\#\{i:z_{i,:}\ne x_{i,:}\}\le k
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="Equation 7 minimizes squared distance to the dense proposal v subject to bounds measured from the clean image x: at every retained pixel, each channel keeps its proposed value if it lies within [−ε, ε] and otherwise clips to the nearest endpoint."
      zh="式 7 在以原图 x 为基准的约束下最小化到稠密提案 v 的平方距离：对于保留的像素，位于 [−ε, ε] 区间内的通道沿用提案值，超出范围的通道则截断至最近端点。"
    /></p>
    <PaperEquation number="9–10" math={tex`\begin{aligned}
      d_{ij} &= v_{ij}-x_{ij} \\
      \bar d_{ij} &= \operatorname{clip}_{[-\epsilon,\epsilon]}(d_{ij}) \\
      S_i &= \sum_{j\in\{R,G,B\}}\!
        \left[d_{ij}^{\,2}-(d_{ij}-\bar d_{ij})^2\right]
    \end{aligned}`} />
    <p className="tide-prose"><Localized
      en="For any pixel, dropping it forfeits its entire proposed RGB change whereas keeping it incurs only the clipping residual; the difference Sᵢ is the exact squared-error saving from selecting that pixel. Because squared Frobenius distance decomposes additively across pixels, retaining the top k values of Sᵢ solves the constrained projection in closed form."
      zh="对单个像素而言，舍弃它会损失整组三通道提案改动，而保留它仅产生截断残差，两者之差 Sᵢ 即选入该像素挽回的平方误差。由于平方 Frobenius 距离按像素线性可加，直接保留 Sᵢ 最大的 k 个像素即可求得约束投影的闭式最优解。"
    /></p>
    <p id="sam-pixel-paradox" className="tide-prose"><Localized
      en="For example, a single-channel proposal (a, 0, 0) with a > ε saves 2aε − ε², whereas a three-channel proposal (ε, ε, −ε) saves 3ε²—breaking even at a = 2ε. Ranking by raw unclipped magnitude would put the crossover elsewhere because it ignores how much of each proposed change survives clipping."
      zh="例如，当 a > ε 时，单通道提案 (a, 0, 0) 挽回的误差为 2aε − ε²，而三通道提案 (ε, ε, −ε) 的收益为 3ε²，两者在 a = 2ε 处持平。若仅按截断前的原始扰动大小排序，交点位置将会偏移，因为那忽略了超出上限后实际可保留的改变量。"
    /></p>
  </>;
}
