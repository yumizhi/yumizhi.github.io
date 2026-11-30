import { Localized } from '../language';
import { SamPixelSavingsSchematic } from '../pedagogical-schematics';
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
      en="Dropping a spatial position p incurs the full squared Frobenius magnitude Σ_{j ∈ {R,G,B}} d_{pj}² of its proposed RGB displacement. Retaining and box-clipping that position to [−ε, +ε]³ incurs only the squared excess Σ_{j ∈ {R,G,B}} (d_{pj} − d̄_{pj})² beyond the permitted channel ceiling. Their difference S_p ≥ 0 quantifies the exact net reduction in projection error achieved by allocating one spatial budget slot to pixel p. Because the squared Frobenius objective decomposes as a separable sum over all H × W spatial locations, sorting S_p in descending order and selecting the top k pixels yields a deterministic, globally optimal closed-form solution in O(HW log(HW)) time."
      zh="从代数分解来看，若在投影中舍弃某个空间像素位置 p（令其回退为原图值 x_{p,:}），目标函数将承担该点三通道候选位移的完整平方和误差 Σ_{j ∈ {R,G,B}} d_{pj}²；反之，若保留该像素并将其各通道截断至盒式区间 [−ε, +ε]，则仅需承担超出 ±ε 边界的残差平方和 Σ_{j ∈ {R,G,B}} (d_{pj} − d̄_{pj})²。两项误差之差 S_p ≥ 0 精确刻画了向像素 p 分配一个空间预算名额所能挽回的净平方误差削减量。由于平方 Frobenius 范数在全部 H × W 个空间位置上具有严格的线性可加性，只需对全图像素的净收益 S_p 按降序排列并截取前 k 项，即可在 O(HW log(HW)) 时间内一步获得该非凸混合约束问题的全局最优闭式解。"
    /></p>
    <p className="tide-prose"><Localized
      en="Notice how box-clipping changes the ranking compared to naive unclipped Euclidean norm: a single-channel spike with one large coordinate d = (a, 0, 0) (where a > ε) loses (a − ε)² to clipping and saves only 2aε − ε², whereas a balanced three-channel displacement d = (ε, ε, −ε) suffers zero clipping loss and saves the full 3ε². Thus S_p naturally favors pixels where all three RGB channels contribute coherently within the l_∞ budget."
      zh="值得注意的是，扣除截断损耗后的净收益 S_p 与朴素的未截断欧氏范数排序存在本质差异：对于单个通道出现极端尖峰的候选点 d = (a, 0, 0)（其中 a > ε），超出 ε 的部分在截断中被悉数削去，其实际净收益仅为 2aε − ε²；而对于红、绿、蓝三通道均衡发力的候选点 d = (ε, ε, −ε)，由于三通道均未越界、截断损耗为零，其净收益可完整达到 3ε²。这一代数特性使得闭式投影算子天然偏爱三通道协同一致的语义边缘像素。"
    /></p>
    <SamPixelSavingsSchematic />
  </>;
}
