export type EssayCopy = { en: string; zh: string };
export type EssayChapter = { title?: EssayCopy; body: EssayCopy[] };

export const sasboChapters: EssayChapter[] = [
  {
    title: { en: 'Why Antithetic Sampling Stabilizes High-Dimensional Discrete Search', zh: '对偶抽样如何在高维离散空间中消除梯度方差' },
    body: [
      {
        en: 'Applying score-function estimators such as REINFORCE directly to thousands of Bernoulli pixel gates suffers from prohibitive variance because every coordinate multiplies the global scalar loss even when its own probability has already converged near 0 or 1. Training an auxiliary neural control variate per image would defeat query and compute efficiency.',
        zh: '若在数千乃至数万维的伯努利通道掩码上直接套用朴素策略梯度（REINFORCE），全局标量分类损失会无差别地乘到每一个坐标维度上，即便已经高度确定（概率接近 0 或 1）的通道也会持续注入剧烈噪声；而倘若为每张测试图像单独训练一个基线控制变量网络，计算开销又会得不偿失。',
      },
      {
        en: 'Augment-Reinforce-Merge (ARM) eliminates learned baselines by coupling two binary masks M⁻ = 1[u < p] and M⁺ = 1[u > 1 − p] through a single shared uniform vector u ∼ U(0, 1)^d. Whenever coordinate j already has pⱼ ≈ 0 or pⱼ ≈ 1, almost every draw uⱼ resolves to the exact same binary value in both M⁻ and M⁺; when all settled coordinates agree, zero-difference intervals vanish automatically and the loss difference F(M⁺) − F(M⁻) concentrates gradient variance strictly onto uncertain boundary gates near pⱼ ≈ 0.5.',
        zh: 'ARM（Augment-Reinforce-Merge）估计器利用单次均匀抽样向量 u ∼ U(0, 1)^d 同时耦合构造对偶掩码 M⁻ = 1[u < p] 与 M⁺ = 1[u > 1 − p]，巧妙绕开了基线网络。对于概率已收敛至接近 0 或 1 的确定性通道，绝大多数随机数都会在 M⁻ 与 M⁺ 中给出完全一致的开关状态；当占主导地位的确定性坐标取值相同时，重叠区间上的损失差自动归零，从而使差分信号 F(M⁺) − F(M⁻) 天然聚焦于概率尚在 0.5 附近摇摆的关键边界候选坐标。',
      },
    ],
  },
  {
    title: { en: 'Alternating Optimization & Logarithmic Prefix Pruning', zh: '离散-连续交替收敛与对数级二分前缀剪枝' },
    body: [
      {
        en: 'Because coordinate selection and amplitude tuning depend on each other—an amplitude cannot be refined until its gate opens, yet a gate’s marginal utility depends on the amplitudes around it—SASBO alternates stochastic ARM logit steps on φ with bounded projected-gradient updates on E. During the E-step, gradients flow exclusively through currently active entries while inactive entries contribute zero norm and zero loss sensitivity.',
        zh: '在稀疏攻击中，位置选择与幅度寻优存在强耦合：未打开的通道无法评估连续幅度的潜力，而某个通道是否值得保留又取决于相邻已激活通道的当前幅度配置。SASBO 通过在掩码参数 φ 的 ARM 随机更新与连续幅度 E 的有界投影梯度更新之间交替迭代，让连续步仅在当前激活子集上精细雕琢幅度，再由下一轮离散步根据新幅度重新评估各通道的边际贡献。',
      },
      {
        en: 'Once alternating updates cross the adversarial decision boundary, early scaffolding coordinates selected during initial exploration often become superfluous once stronger multi-channel combinations lock in. Sorting active entries in descending order of their learned probabilities pⱼ = σ(φⱼ) provides an informative importance ordering at zero extra gradient cost: a logarithmic binary search over prefix lengths tests O(log ‖M‖₀) forward passes to retain the shortest prefix that still preserves misclassification.',
        zh: '当交替迭代成功跨过目标分类边界后，搜索早期为了试探梯度方向而临时激活的部分“脚手架坐标”，在更强的多通道组合收敛后往往已不再必要。此时直接复用已学到的伯努利选中概率 pⱼ = σ(φⱼ) 对当前激活通道做降序排列，即可零成本获得一份高质量重要性序列；随后对前缀保留长度执行二分搜索，仅需 O(log ‖M‖₀) 次纯前向推理即可一次性剥离全部冗余通道，大幅压低最终报告的 ℓ₀ 计数。',
      },
    ],
  },
];

export const samChapters: EssayChapter[] = [
  {
    title: { en: 'Consensus Support Steps and Held-Out Query Verification', zh: '内层支持集符号共识与外层留一查询反馈' },
    body: [
      {
        en: 'Within meta-episode i, SAM freezes all classifier parameters and partitions a sampled surrogate subset into a multi-model support group Sᵢ and a disjoint held-out query classifier qᵢ. Across K inner steps, input gradients from every model in Sᵢ are normalized and summed before taking the sign. Where two architectures exhibit opposing high-frequency gradient oscillations, their components partially cancel; where diverse backbones agree on semantic boundary directions, their gradients reinforce.',
        zh: '在第 i 轮元学习任务中，SAM 全程冻结所有替代模型的网络权重，并从模型池中随机划分出包含多个骨干网的支持子集 Sᵢ 以及与之互斥的留一查询分类器 qᵢ。在内层 K 步迭代中，算法先将 Sᵢ 内各模型对当前图像求得的归一化输入梯度加权求和，最后再统一取符号——不同架构在局部高频纹理上的正负振荡在求和中相互抵消，而跨卷积与残差结构共有的脆弱决策方向则得以增强保留。',
      },
      {
        en: 'Crucially, SAM does not simply keep the inner proposal xᵢ,ₖ. Instead, it evaluates the gradient of the held-out query classifier qᵢ at xᵢ,ₖ—an architecture never consulted during the inner loop—and applies that meta-gradient back to the episode’s starting image xᵢ. Rotating support and query roles across episodes forces the sparse perturbation to favor pixel locations whose influence survives architecture transitions rather than memorizing fixed ensemble weights.',
        zh: '更为关键的是，SAM 并不会直接采纳内层终点图 xᵢ,ₖ，而是引入元学习的“模拟测试”思想：使用本轮内层从未见过的留一查询模型 qᵢ 在候选点 xᵢ,ₖ 处计算外层迁移梯度，并将该梯度回代作用于本轮起点 xᵢ 生成稠密更新提案 vᵢ。随着轮次推进不断轮换各白盒模型在“内层支持”与“外层查询”之间的角色，稀疏预算被迫集中投向那些跨网络拓扑依然能稳定推高分类损失的共性空间区域。',
      },
    ],
  },
  {
    title: { en: 'Exact Closed-Form Spatial Pixel (ℓ₀, ℓ∞) Projection', zh: '空间像素级 (ℓ₀, ℓ∞) 约束下的闭式全局最优投影' },
    body: [
      {
        en: 'Unlike channel-wise sparsity where R, G, and B count separately, spatial pixel sparsity grants all three color channels at pixel location (h, w) freedom within [−ε, ε] for the price of 1 pixel in the budget k. Because the outer meta-step can propose nonzero updates outside the previous episode’s pixel mask, naive masking would freeze coordinate locations prematurely and trap bad initial pixels forever.',
        zh: '与按单颜色通道计数的设置不同，空间像素级稀疏约束允许被选中像素位置 (h, w) 下的 R、G、B 三个通道同时在 [−ε, ε] 幅度内变化，而仅消耗 1 个像素预算名额。由于外层查询更新会在全图范围提出新的稠密改动提案 vᵢ，倘若只允许沿用上一轮的旧像素掩码，坐标集合就会过早僵化而无法替换早期选错的次优像素。',
      },
      {
        en: 'SAM solves the joint projection min_z ‖vᵢ − z‖_F² subject to |z − x|∞ ≤ ε and spatial ℓ₀ ≤ k to global optimality in closed form. Because squared Frobenius error decomposes additively over pixels, dropping pixel p costs the full squared RGB residual Σ d_{p,c}², whereas retaining pixel p and clipping its channels to [−ε, ε] costs only the squared excess Σ (d_{p,c} − clip(d_{p,c}))². Ranking all H × W pixels by their exact error-reduction score S_p and selecting the top k dynamically reallocates the sparse support every single episode.',
        zh: 'SAM 利用平方 Frobenius 范数在空间像素维度上的严格可加性，给出了联合约束投影问题的闭式全局最优解：若放弃某个像素位置 p，投影将承担该处三通道候选增量的完整平方和误差 Σ d_{p,c}²；若保留该像素并将其裁剪至合法区间 [−ε, ε]，则仅需承担超出 ε 部分的截断残差平方和。两者之差 S_p 精确刻画了保留该像素所挽回的投影误差净收益——每轮只需对全图像素的 S_p 一次性排序并取前 k 大位置，即可在毫秒级开销内实现稀疏像素集合的全局动态重分配。',
      },
    ],
  },
];
