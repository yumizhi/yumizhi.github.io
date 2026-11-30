import type { EssayChapter } from './essay-chapters';

export const sasboEvidence: EssayChapter[] = [
  {
    title: {
      en: 'Why Exact Binary Gates Avoid the Shrinkage Bias of ℓ₁ Regularization',
      zh: '为什么严格二值掩码能够彻底规避 ℓ₁ 正则化的幅度收缩偏置',
    },
    body: [
      {
        en: 'To understand why SASBO consistently finds smaller support sets than ℓ₁-relaxed methods, consider the optimality conditions of the two formulations. Under an ℓ₁ penalty λ Σ |δ_j|, every active nonzero coordinate experiences a constant shrinkage force ±λ pulling its amplitude back toward zero regardless of how critical that coordinate is for crossing the decision boundary. Because the maximum excursion on high-leverage coordinates is damped by λ, the optimizer is forced to recruit additional secondary coordinates to accumulate enough logit change.',
        zh: '要从理论上理解为什么 SASBO 的离散分解能比如 ℓ₁ 凸松弛找到更紧致的支撑集，只需考察两者的最优性一阶条件。在连续 ℓ₁ 惩罚 λ Σ |δ_j| 下，任何一个已激活的非零通道，无论它对跨越决策边界有多么关键，其梯度更新都会受到一个恒定的收缩力 ±λ 将幅度往零拉拽。由于核心高杠杆坐标的幅度伸展被正则项强行压制，优化器为了凑够翻转分类边界所需的总逻辑斯蒂位移，就不得不额外打开更多次要坐标来分摊任务。',
      },
      {
        en: 'By contrast, in SASBO’s factorized objective R(φ, E) = E_M[F(M ⊙ E)] + Σ e_j p_j, the sparsity penalty acts on the Bernoulli selection probabilities p_j = σ(φ_j) rather than the continuous amplitudes E_j directly. Once a coordinate gate is open (M_j = 1), its continuous amplitude E_j is free to utilize the full permitted interval [−ε, +ε] without shrinkage distortion—maximizing per-coordinate leverage so fewer total switches need to turn on.',
        zh: '相比之下，在 SASBO 的分解目标函数中，稀疏惩罚项作用在伯努利门控的选中概率 p_j = σ(φ_j) 上，而非直接惩罚连续幅度 E_j 的绝对值。只要某个坐标开关在当前前向评估中被打开（M_j = 1），其连续幅度 E_j 就可以在合法区间 [−ε, +ε] 内毫无收缩偏置地充分延展直至触及盒式边界——单点杠杆率被最大化释放后，所需的总激活坐标数自然显著下降。',
      },
    ],
  },
  {
    title: {
      en: 'Non-Monotonic Support Evolution vs. Irreversible Greedy Accretion',
      zh: '非单调支撑集演化如何克服贪心搜索的“只进不出”路径依赖',
    },
    body: [
      {
        en: 'Sequential greedy algorithms build their active set monotonically: S₁ ⊂ S₂ ⊂ … ⊂ S_k. In a non-convex loss landscape, the single steepest coordinate at step 1 is often a local bridge that becomes geometrically redundant once two synergistic coordinates at steps 4 and 5 activate together. Because greedy accretion lacks a mechanism to re-evaluate early picks in light of later amplitude shifts, early scaffolding coordinates remain permanently frozen inside the final perturbation.',
        zh: '逐步贪心算法按严格单调递增的方式构造支撑集：S₁ ⊂ S₂ ⊂ … ⊂ S_k。然而在高度非凸的深度网络损失曲面上，第 1 步局部斜率最陡的单个坐标往往只是一块“过渡踏板”；当第 4 步与第 5 步的一对强协同坐标同时激活并将画像推入新的曲面盆地后，最初那块踏板在几何上早已失去存在价值。由于贪心累加缺乏回溯淘汰机制，早期选入的过渡坐标只能永久滞留在最终扰动中。',
      },
      {
        en: 'SASBO’s alternating optimization makes support membership reversible throughout training. When later coordinates converge to strong amplitudes E, an early scaffolding coordinate j that no longer lowers classification loss yields F(M⁺) − F(M⁻) ≥ 0 whenever M⁺ and M⁻ differ at j; ARM updates then drive its logit φ_j downward, and the final probability-ranked binary prefix search strips away the tail of low-probability scaffolding gates in O(log ‖M‖₀) forward evaluations.',
        zh: 'SASBO 的“离散概率—连续幅度”交替演化则赋予了支撑集全程可逆的自我净化能力。当后续更强的多通道组合在幅度更新中成型后，早期过渡坐标 j 对降低分类损失的边际贡献随之消失，在 ARM 对偶抽样中表现为包含 j 与不包含 j 的损失差趋于零甚至转正；梯度步随即自动下调其门控参数 φ_j，最终配合按概率降序排列的对数二分前缀剪枝，仅需 O(log ‖M‖₀) 次纯前向检验即可将沉淀在尾部的过渡坐标一次性彻底剥离。',
      },
    ],
  },
];

export const samEvidence: EssayChapter[] = [
  {
    title: {
      en: 'First-Order Taylor Analysis of the Held-Out Query Step',
      zh: '外层留一查询步的一阶泰勒展开与跨架构梯度内积最大化',
    },
    body: [
      {
        en: 'Why does evaluating the held-out query model q_i at the inner proposal x_{i,K}—and applying that gradient back to the episode base point x_i—promote cross-architecture transfer? Expanding the query loss L_q(x_i + Δ_inner) to first order around x_i shows that improvements on the unseen query architecture are proportional to the inner product ⟨∇_x L_q(x_i), Δ_inner⟩ between the unseen query gradient and the inner support consensus displacement.',
        zh: '为什么在支持集走完 K 步得到的候选点 x_{i,K} 处计算留一查询模型 q_i 的梯度，并将其回代作用于本轮起点 x_i，就能迫使稀疏扰动具备跨架构迁移力？将未见查询模型的损失函数 L_q(x_i + Δ_inner) 在起点 x_i 附近作泰勒展开即可看清本质：候选位移 Δ_inner 能否在未参与内层的查询架构上同样推高损失，直接取决于内层共识位移与外层查询梯度之间的方向内积 ⟨∇_x L_q, Δ_inner⟩。',
      },
      {
        en: 'If the inner support steps drifted into a high-curvature pocket specific to VGG19, the query classifier q_i (say ResNet152 or DenseNet201) exhibits a nearly orthogonal or opposing gradient at x_{i,K}. Feeding ∇_x L_q(x_{i,K}) into the outer update before closed-form spatial projection 𝒫(v_i) acts as an episodic filter: only spatial pixels where support consensus and held-out query gradients align survive the top-k error-reduction threshold S_p.',
        zh: '倘若内层支持步滑入了某个仅对 VGG19 生效的局部高曲率陷阱，那么来自不同拓扑家族的查询分类器 q_i（如 ResNet152 或 DenseNet201）在候选点 x_{i,K} 处的梯度就会与内层位移近乎正交甚至反向。将外层查询梯度回代形成候选图 v_i 并送入闭式空间投影算子 𝒫(v_i)，相当于在每一轮末尾设立了一道跨族对齐筛网：唯有内层支持共识与外层独立考官同向发力的空间像素，才能在三通道净误差削减量 S_p 的排序中胜出并夺得前 k 个像素名额。',
      },
    ],
  },
  {
    title: {
      en: 'Pre-Sign Summation as a Cross-Backbone Spectral Filter',
      zh: '符号前梯度加权求和的跨骨干网低通滤波机理',
    },
    body: [
      {
        en: 'A subtle detail in Equation 2–3 is that SAM sums normalized support gradients first (G_{i,j} = Σ w_s ∇_x L_s) and applies sign(·) only after summation. Because the sign operator is nonlinear, sign(Σ w_s g_s) differs fundamentally from Σ sign(g_s): at pixel channels where two architectures disagree in sign, a large noisy gradient from one overfitted layer is damped or cancelled by opposing gradients from other backbones before quantization to {−1, +1}.',
        zh: '公式（2–3）中一个极易被忽视却至关重要的数学细节是：SAM 先对支持集内各模型的归一化输入梯度做加权求和 G_{i,j} = Σ w_s ∇_x L_s，最后才施加非线性符号算子 sign(·)。由于符号算子高度非线性，先求和后取符号与先取符号后投票在代数上完全不同：在各网络分歧剧烈的高频纹理像素上，不同架构的正负梯度分量在连续求和中先行相互抵消，从而避免了局部振荡噪声被 sign(·) 直接放大为单位步长 {−1, +1}。',
      },
      {
        en: 'Across plain convolutional stacks (VGG), residual identity highways (ResNet), and dense feature concatenations (DenseNet), high-frequency checkerboard artifacts vary by stride and receptive-field wiring, whereas lower-frequency object contour sensitivities share consistent signs. Pre-sign consensus followed by dynamic k-pixel Frobenius reallocation continuously concentrates the sparse budget onto those shared semantic contours.',
        zh: '在纯卷积堆叠（VGG）、恒等残差跳连（ResNet）与密集特征拼接（DenseNet）三类截然不同的拓扑结构之间，由卷积步幅和局部感受野引起的棋盘格高频梯度毛刺相位各异，而围绕物体语义轮廓与主结构边缘的梯度方向则具有高度跨架构一致性。符号前连续求和配合每轮闭式 k 像素动态重投影，使有限的稀疏预算在多轮迭代中自然收敛至跨网络共有的语义边界之上。',
      },
    ],
  },
];
