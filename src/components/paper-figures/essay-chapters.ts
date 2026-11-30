export type EssayCopy = { en: string; zh: string };
export type EssayChapter = { title?: EssayCopy; body: EssayCopy[] };

export const sasboChapters: EssayChapter[] = [
  {
    title: { en: 'Why Antithetic Sampling Stabilizes Discrete Coordinate Search', zh: '对偶抽样如何稳定离散坐标搜索' },
    body: [{
      en: 'Evaluating REINFORCE on high-dimensional Bernoulli masks suffers from high gradient variance unless paired with a carefully tuned baseline. ARM avoids learned baselines by coupling two masks M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] through a single uniform draw u ~ U(0,1)^d. Coordinates whose probabilities are already near 0 or 1 resolve identically in both masks and contribute zero variance, concentrating gradient signal strictly on uncertain candidate coordinates.',
      zh: '在高维伯努利掩码上直接使用 REINFORCE 往往面临极高的梯度方差。ARM 不依赖额外学习的基线网络，而是用同一次均匀抽样 u ~ U(0,1)^d 构造对偶掩码 M⁻ = 1[u < p] 与 M⁺ = 1[u > 1 − p]。概率已趋近 0 或 1 的确定性坐标在两张掩码中取值相同、损失差自然抵消，从而将梯度信号集中于边界尚不确定的候选坐标。',
    }],
  },
  {
    title: { en: 'Probability-Ranked Support Pruning', zh: '按学习概率排序的二分剪枝' },
    body: [{
      en: 'After alternating updates between θ (mask logits) and E (bounded continuous amplitudes) produce a valid adversarial example, early coordinates may no longer be necessary once stronger synergistic coordinates have converged. Ordering active entries by their learned Bernoulli probabilities p_j = σ(θ_j) and running binary search over prefix lengths removes redundant tensor entries without additional gradient steps.',
      zh: '当掩码参数 θ 与有界连续幅度 E 经交替优化找到有效扰动后，早期入选的部分坐标在其他协同位置收敛后可能已不再必要。将当前激活坐标按学到的伯努利概率 p_j = σ(θ_j) 降序排列，并对前缀长度做二分搜索检验，无需额外反向传播即可剔除冗余通道。',
    }],
  },
];

export const samChapters: EssayChapter[] = [
  {
    title: { en: 'Consensus Support Steps and Held-Out Query Feedback', zh: '内层支持共识与外层留一查询反馈' },
    body: [{
      en: 'Within episode i, SAM samples a support subset S_i and a disjoint query classifier q_i from the surrogate pool while keeping all classifier weights frozen. Summing normalized gradients across S_i cancels architecture-specific sign oscillations before taking the inner step; evaluating ∇_x L_{q_i}(x_{i,K}) on the resulting proposal then tests whether those perturbations actually cross decision boundaries on an architecture omitted from the inner loop.',
      zh: '在第 i 轮任务中，SAM 冻结所有分类器权重，从替代模型池中抽取支持子集 S_i 与互斥的查询分类器 q_i。内层对 S_i 的梯度加权求和后再取符号，能够抵消单一架构特有的高频梯度振荡；随后在候选图 x_{i,K} 上计算未参与内层的查询模型梯度 ∇_x L_{q_i}(x_{i,K})，直接检验这组稀疏改动是否具备跨架构效力。',
    }],
  },
  {
    title: { en: 'Exact Pixel-Level ℓ₀ / ℓ∞ Projection', zh: '精确的空间像素级 ℓ₀ / ℓ∞ 闭式投影' },
    body: [{
      en: 'Unlike channel-wise sparsity, spatial pixel sparsity permits all three RGB channels at a selected pixel (h, w) to change within [−ε, ε] for the cost of a single budget slot. Minimizing Frobenius distance ‖v − z‖_F² subject to |z − x|_∞ ≤ ε and spatial ℓ₀ ≤ k decomposes additively across pixels: clipping each channel residual d̄_{p,c} = clip(d_{p,c}, −ε, ε) yields an exact per-pixel error reduction S_p = ∑_c [d_{p,c}² − (d_{p,c} − d̄_{p,c})²], solved globally by retaining the top-k pixels.',
      zh: '不同于按单通道计数的稀疏约束，空间像素级预算允许被选中像素 (h, w) 的 R、G、B 三个通道同时在 [−ε, ε] 内变化而仅消耗 1 个预算名额。最小化 ‖v − z‖_F² 的投影问题可按空间位置精确可加分解：对各通道残差做区间裁剪 d̄_{p,c} = clip(d_{p,c}, −ε, ε) 后，保留像素 p 所减少的平方误差恰为 S_p = ∑_c [d_{p,c}² − (d_{p,c} − d̄_{p,c})²]，全局最优解只需保留 S_p 最大的前 k 个像素。',
    }],
  },
];
