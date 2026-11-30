export type StudyOpening = {
  title: { en: string; zh: string };
  questions: { en: string; zh: string }[];
  paragraphs: { en: string; zh: string }[];
};

export const studyOpenings: Record<'tide' | 'sasbo' | 'sparse-meta-learning', StudyOpening> = {
  tide: {
    title: {
      en: 'Intuitive Foundation: Why Initial-Noise Marks Shift Layout—and Why Naive Guidance Still Collides',
      zh: '直观理解：为什么初始噪声水印会改写构图，而推迟写入后又该如何化解引导冲突？',
    },
    questions: [
      {
        en: 'Why does an unmarked vs. watermarked diffusion run with the exact same prompt and random seed produce a front-facing car in one image and tail lights in the other?',
        zh: '使用完全相同的提示词与随机种子，为什么在初始噪声里写一个频域环，就会把原本正对镜头的红色跑车变成背对镜头的车尾？',
      },
      {
        en: 'If we wait until the scene outline has already formed at step τ before writing the watermark, why does ordinary sampling wash that watermark away?',
        zh: '既然改初始噪声会破坏构图，那等画面轮廓在中间步 τ 定型后再写入水印行不行？为什么直接继续去噪会让水印信号迅速流失？',
      },
      {
        en: 'How can two guidance signals—prompt semantics and watermark preservation—share one denoising trajectory without fighting over pixel structure?',
        zh: '文本语义引导与水印保留引导同时拉扯同一个潜变量时，怎样在数学上把两者的冲突方向彻底剥离？',
      },
    ],
    paragraphs: [
      {
        en: 'To build physical intuition, think of reverse diffusion sampling as sculpting a 3D form out of dense fog across a sequence of probability-flow ODE integration passes. In the earliest high-noise regime (t → T), the log-signal-to-noise ratio log(ᾱ_t / (1 − ᾱ_t)) is deeply negative across all spatial frequencies: the score network ∇_z log p_t(z | c_txt) cannot resolve fine surface textures yet and instead undergoes a symmetry-breaking bifurcation that determines global scene topology—where the horizon sits, whether a vehicle faces toward or away from the lens, and how foreground mass separates from background space. Overwriting concentric Fourier bands directly inside the initial Gaussian draw z_T (as initial-latent watermarking does) perturbs the boundary condition of the ODE before that topological bifurcation occurs. Subsequent deterministic integration steps exponentiate this early mid-frequency phase shift along unstable manifold directions, rotating object pose or rearranging scene geometry even though every prompt token and pseudo-random seed bit stayed identical.',
        zh: '我们可以先借用一个直观的“雾中塑像”物理类比，从概率流常微分方程（Probability-Flow ODE）的动力系统视角来审视扩散采样。在从纯高斯先验 z_T 逆向积分至清晰图像 x_0 的轨迹中，不同时间区间对应着截然不同的空间频谱对称性破缺过程：在最早期的高噪声阶段（t → T），对数信噪比 log(ᾱ_t / (1 − ᾱ_t)) 在全频段均为深幅负值，此时分数网络 ∇_z log p_t(z | c_txt) 根本看不清车漆反光或局部纹理，而是正处于决定全局拓扑的分岔点——地平线落在何处、主体占据多大立体角、跑车是车头迎向镜头还是车尾背对镜头。以 Tree-Ring 为代表的初始潜变量水印直接在 t = T 的高斯噪声频域覆写同心环密钥，在数学上等价于在动力系统发生拓扑分岔之前篡改了初值边界条件；哪怕提示词与随机种子分毫不差，这处早期中低频相位偏移也会沿着高李雅普诺夫指数的不稳定流形方向被后续非线性积分逐层放大，最终收敛到另一处构图截然不同的吸引子盆地。',
      },
      {
        en: 'Once we see why t = T perturbs global layout, a natural structural remedy follows: let ordinary text-conditioned denoising proceed completely undisturbed from T down to an intermediate locking step τ until the coarse low-frequency silhouette and camera azimuth have crossed their bifurcation threshold, and inject the conjugate-symmetric Fourier ring there. Yet pure delayed injection immediately hits a second dynamical barrier. Across the remaining refinement horizon (τ → 0), classifier-free guidance (CFG) amplifies the conditional text score residual Δ_t^txt = ε_θ(z_t, t, c_txt) − ε_θ(z_t, t, ∅) at every integration step. Because the unconditioned text score acts as a strong restoring vector field pulling latents back toward the unmarked conditional manifold, an unguided mid-trajectory spectral edit is progressively projected out and attenuated before the trajectory reaches t = 0.',
        zh: '看清了“初值分岔偏移”的几何根源后，一个非常自然的推论便浮出水面：既然前段积分负责打破全局对称性并锁定宏观构图，那我们干脆让前段去噪（T → τ）完全不加干预地沿原始轨迹自然演化，等主体方位角与前景轮廓在第 τ 步已经稳固成型后，再切入二维频域替换一圈共轭对称的傅里叶环。然而理论与实测均表明，单靠“推迟写入”立刻会撞上第二道动力学屏障：在剩余的 τ → 0 细化进程中，分类器自由引导（CFG）在每一步都会大幅放大文本条件残差 Δ_t^txt = ε_θ(z_t, t, c_txt) − ε_θ(z_t, t, ∅)。由于该条件向量场具有强烈的流形恢复刚性，会持续将偏离无水印条件流形的频谱分量拉回原轨道，缺乏后续引导保护的中途水印就像写在潮间带沙滩上的字，经历数十步积分冲刷后便会迅速衰减。',
      },
      {
        en: 'Conversely, if we naively add a fixed-weight auxiliary watermark guidance vector Δ_t^wm = ε_θ(z_t, t, c_wm) − ε_θ(z_t, t, ∅) alongside Δ_t^txt during τ → 0, the two vector fields generically share a nonzero inner product ⟨Δ_t^wm, Δ_t^txt⟩ ≠ 0. Whenever the watermark residual has a negative or oblique projection onto the active text-refinement subspace, the two forces collide directly inside the same feature dimensions—degrading structural sharpness or re-introducing local geometric drift. TIDE resolves both halves of this dilemma from first principles: it jointly optimizes the step-τ spectral template W and a continuous auxiliary embedding c_wm under dual short- and long-horizon reconstruction anchors, and during τ → 0 projects every watermark update onto the orthogonal complement of recent text-guidance directions while throttling step length exponentially whenever trajectory curvature spikes.',
        zh: '反过来，如果我们在 τ → 0 阶段简单地把辅助水印引导项 Δ_t^wm = ε_θ(z_t, t, c_wm) − ε_θ(z_t, t, ∅) 以固定权重线性叠加到文本引导上，两路向量场在潜空间中通常具有非零内积 ⟨Δ_t^wm, Δ_t^txt⟩ ≠ 0。一旦水印残差在当前文本细化方向上的投影为负或斜交，两股力量就会在同一片特征子空间内正面冲撞——轻则破坏高频纹理锐度，重则再次引发局部几何畸变。TIDE 从第一性原理出发，将“中途何时写”与“后续如何护”统一进一套几何自洽的框架：一方面在第 τ 步通过单步 Tweedie 即时解码与完整轨迹参考成图的双重锚点，联合学习频域模板 W 与连续辅助条件嵌入 c_wm；另一方面在 τ → 0 推进时，实时构造近期文本残差张成的切子空间 B_t，将水印残差严格投影至 B_t 的正交补空间内，并随局部轨迹曲率 κ_t 指数级自适应收放引导步长，让水印信号仅沿着“零文本语义干扰”的正交自由度稳健传播。',
      },
    ],
  },
  sasbo: {
    title: {
      en: 'Intuitive Foundation: The Combinatorial Geometry of ℓ₀ Sparsity and Why Convex Relaxations Miss Synergies',
      zh: '直观理解：ℓ₀ 稀疏选择的非凸组合几何，以及为什么凸松弛与贪心法会错失协同解？',
    },
    questions: [
      {
        en: 'Why is exact ℓ₀ sparse perturbation fundamentally a question of subspace topology rather than continuous slope descent?',
        zh: '为什么严格的 ℓ₀ 稀疏扰动在数学本质上是“子空间拓扑筛选”，而非连续可微曲面上的斜坡下降？',
      },
      {
        en: 'Why do classical workarounds—relaxing ℓ₀ to a convex ℓ₁ penalty or picking coordinates greedily one by one—systematically activate redundant dimensions?',
        zh: '为什么把 ℓ₀ 松弛为凸 ℓ₁ 惩罚、或者按单步梯度幅值逐点贪心累加，在几何上必然激活大量冗余坐标维度？',
      },
      {
        en: 'How can we optimize discrete {0, 1} coordinate gates with low-variance unbiased gradients without ever feeding fractional masks into the classifier?',
        zh: '既然 {0, 1} 离散开关处处导数为零，怎样在绝不向分类器输入小数掩码的前提下，用低方差无偏梯度直接训练每个坐标的开启概率？',
      },
    ],
    paragraphs: [
      {
        en: 'To appreciate why exact ℓ₀ sparsity is qualitatively different from dense ℓ₂ or ℓ∞ perturbation, consider the geometry of the feasible set. A dense ℓ∞ ball [−ε, +ε]^d is a single connected d-dimensional hypercube: an optimizer can slide smoothly along all d coordinate axes simultaneously following the local input gradient ∇_x L. By contrast, restricting a perturbation to at most k active entries replaces that single hypercube with the union of (d choose k) lower-dimensional k-faces—a disconnected, non-convex combinatorial lattice of coordinate subspaces whose cardinality grows super-polynomially as Θ(d^k / k!). Selecting an optimal sparse support is therefore not a matter of nudging continuous pixel values down a slope, but of identifying which low-dimensional coordinate subspace intersects the classifier’s decision boundary within the box radius ε.',
        zh: '要理解严格 ℓ₀ 稀疏扰动与常规稠密 ℓ₂ / ℓ∞ 扰动的本质分野，最清晰的视角是考察可行域的拓扑几何。稠密 ℓ∞ 范数球 [−ε, +ε]^d 是一个单一连通的 d 维超立方体，优化器可以顺着局部输入梯度 ∇_x L 在全部 d 根坐标轴上同时平滑滑动；然而一旦施加“至多激活 k 个坐标”的 ℓ₀ 约束，原本连通的超立方体瞬间退化为 C(d, k) 个互不相同的 k 维坐标子空间超平面片的非凸并集——其候选子空间数量随维度呈 Θ(d^k / k!) 阶超多项式爆炸。因此，精确 ℓ₀ 寻优面对的根本不是“顺着连续斜坡走多远”的微积分问题，而是“在浩瀚的坐标轴组合晶格中，哪一个低维子空间能在盒式半径 ε 内直接刺穿高度弯曲的分类决策面”的离散拓扑筛选问题。',
      },
      {
        en: 'Faced with zero derivatives on discrete {0, 1} switches, classical methods resort to two intuitive compromises—and both suffer from structural geometric bias. The first compromise replaces the cardinality count ‖δ‖₀ with the convex ℓ₁ norm Σ |δ_j|. Because the subgradient of λ‖δ‖₁ applies a constant restoring force ±λ against every nonzero coordinate, it shrinks the amplitude of the most decisive coordinates well below the box limit ±ε; to make up the lost logit displacement, the optimizer is forced to open extra secondary coordinates. The second compromise is sequential greedy selection: compute the input gradient at the current point, lock in the coordinate with the largest partial derivative |∂L/∂x_j|, and repeat. Greedy search has two structural blind spots: first-order partial derivatives at the origin cannot see positive off-diagonal Hessian synergies ∂²L/(∂x_i ∂x_j) where two modest coordinates unlock a steep boundary shortcut together; and once an early bridging coordinate is added to the active set, monotonic greedy accretion has no mechanism to revoke it after stronger late coordinates take over.',
        zh: '面对离散 {0, 1} 开关处处导数为零的阻碍，传统方法主要走两条妥协路线，但都在几何上引入了系统性偏差。第一条路线是用连续凸函数 ℓ₁ 范数 Σ |δ_j| 近似替代基数计数 ‖δ‖₀：由于 λ‖δ‖₁ 的次梯度会对所有已激活坐标施加恒定的回拉收缩力 ±λ，最核心坐标原本能够触及盒式边界 ±ε 的最大杠杆位移被强行压扁，优化器为了凑够翻转分类面所需的总位移量，只能被迫开启更多次要坐标。第二条路线是逐点贪心累加：每一步固定已选集合，仅挑选当前单点偏导数 |∂L/∂x_j| 最大的一个坐标永久锁入支撑集。贪心策略存在两大结构性盲区：其一是一阶偏导数看不见海森矩阵（Hessian）的非对角二阶协同项 ∂²L/(∂x_i ∂x_j)——两个单独斜率平平的坐标同时翻转，可能沿着高度弯曲的鞍面捷径直接击穿决策边界；其二是“只进不出”的单调路径依赖——早期为了越过局部平坦区而选入的过渡性铺路坐标，在后期核心协同组合就位后早已沦为几何冗余，却依然永久占据着稀疏名额。',
      },
      {
        en: 'SASBO eliminates both biases by refusing to relax binary gates into continuous fractions. It factorizes the perturbation explicitly into discrete topological switches and bounded continuous amplitudes, δ = M ⊙ E with M ∈ {0, 1}^d and E ∈ [−ε, +ε]^d. Every forward pass through the classifier evaluates a strictly binary mask M drawn from a factorized Bernoulli distribution p = σ(φ), ensuring the network never sees unphysical fractional interpolations. By pairing the antithetic Augment-Reinforce-Merge (ARM) estimator—which diffs whole-mask losses on coupled uniform draws to capture multi-coordinate synergies at low variance—with alternating projected-gradient amplitude refinement and logarithmic binary prefix pruning, SASBO makes support membership reversible and converges to minimal synergistic coordinate sets.',
        zh: 'SASBO 从问题表述层彻底屏弃了“把二值开关松弛成连续小数”的妥协：它将稀疏扰动显式分解为离散拓扑门控 M ∈ {0, 1}^d 与连续有界幅度 E ∈ [−ε, +ε]^d 的阿达马乘积 δ = M ⊙ E。每次向分类器发起前向求值时，参与计算的 M 始终是严格取值为 0 或 1 的纯粹二值掩码，绝不引入半开半闭的过渡态；而在参数空间内，每个坐标门控由服从伯努利分布 p_j = σ(φ_j) 的连续对数几率参数 φ_j 驱动。通过将成对整掩码抽样的低方差无偏 ARM 梯度估计器（天然捕获多坐标同时开启时的非线性协同增益）、针对激活子集连续幅度的交替投影梯度精修，以及收敛后按概率降序排列的 O(log ‖M‖₀) 对数二分前缀剪枝三者有机耦合，SASBO 赋予了支撑集“能进能出”的双向演化能力，从而在非凸组合空间中精准收敛至最紧致的协同坐标子集。',
      },
    ],
  },
  'sparse-meta-learning': {
    title: {
      en: 'Intuitive Foundation: Why Sparse Pixels Overfit Single Backbones—and How Meta-Episodes Generalize',
      zh: '直观理解：为什么稀疏像素极易过拟合单一网络拓扑，以及双层元学习如何提炼跨架构共性？',
    },
    questions: [
      {
        en: 'Why do dense ℓ∞ perturbations transfer naturally across diverse CNNs, whereas restricting edits to a small k-pixel budget causes single-surrogate attacks to collapse on unseen architectures?',
        zh: '为什么允许全图像素微调的稠密 ℓ∞ 扰动能顺畅地跨网络迁移，而一旦把预算收紧为仅修改 k 个空间像素，单模型优化出的扰动在未知架构上就会迅速失效？',
      },
      {
        en: 'Why isn’t static ensemble averaging over accessible white-box surrogates sufficient—what distinct geometric role does holding one surrogate out as a rotating outer query play?',
        zh: '既然手头有多个白盒替代模型，为什么简单将它们的损失求平均做静态集成仍会过拟合，而非要在每一轮留出一个互斥模型充当“外层查询考官”？',
      },
      {
        en: 'When an outer meta-step proposes dense RGB updates across the entire image plane, how do we project back onto at most k spatial pixels and channel bounds ±ε to exact global optimality?',
        zh: '当外层元更新在全图平面上提出新的稠密三通道改动方向时，怎样用闭式代数一步求出严格满足“至多 k 个空间像素且单通道不超 ±ε”的全局最优投影？',
      },
    ],
    paragraphs: [
      {
        en: 'To understand why sparse transferability is fundamentally harder than dense transferability, examine the spectral structure of input Jacobians across neural architectures. Every classifier’s input gradient ∇_x L(f(x), y) can be decomposed into two components: low-to-mid-frequency semantic contour modes that are shared across almost all vision backbones trained on natural images, and high-frequency, high-curvature local filter resonances dictated by a specific network’s convolutional stride, receptive-field wiring, or skip-connection topology. Under a dense ℓ∞ perturbation where all H × W pixels shift by ±ε, local architectural resonances average out over thousands of coordinates while the coherent semantic modes accumulate a large directional inner product across unseen classifiers. Under a strict k-pixel ceiling, however, budget scarcity turns pathological: a greedy single-model optimizer pours almost every one of its k pixel slots into the sharpest local Jacobian spikes of the source network. Those spikes act like a key cut to the microscopic burs of one specific lock—highly effective on the source white-box model, yet nearly orthogonal to the decision boundary normal of a different architectural family.',
        zh: '要从第一性原理理解“为什么稀疏迁移比稠密迁移难得多”，需要审视深度视觉网络输入雅可比矩阵（Input Jacobian）的频谱分解结构。任何分类器对输入图像的梯度向量场 ∇_x L(f(x), y) 都可以正交拆解为两部分：一部分是由自然图像语义目标决定的中低频主体轮廓主分量，它在几乎所有视觉骨干网之间高度共线；另一部分则是由特定网络的卷积步幅、局部感受野排布或残差跳连拓扑决定的高频高曲率局部谐振毛刺。在允许全图所有像素同时微调 ±ε 的稠密 ℓ∞ 场景下，各模型特有的高频振荡在成千上万个空间坐标的积分中相互抵消，而同向叠加的语义主分量则能稳定推跨未知黑盒网络的决策边界。然而一旦施加“至多修改 k 个空间像素”的严苛配额，稀缺性会彻底扭曲寻优偏好：单模型优化器为了在极少像素内榨取最大损失增量，会把几乎全部 k 个名额精准投向源模型雅可比矩阵中最尖锐的局部高频奇异峰——这就像照着同一把锁芯内部的微小毛刺配钥匙，在源白盒模型上固然一拧就开，可一旦换作拓扑结构不同的未知黑盒网络，这些特化像素位置上的梯度方向便与新模型的决策面法向近乎正交。',
      },
      {
        en: 'Even static ensembling—minimizing the fixed average loss (1/M) Σ_m L_m(x + δ) over all available white-box surrogates simultaneously—fails to cure this sparse overfitting. Because a static ensemble exposes the exact same summed landscape on every gradient evaluation, a k-pixel optimizer can still exploit narrow high-curvature pockets formed by the static intersection of those specific M surrogates. SAM resolves this by reformulating sparse perturbation generation as a parameter-frozen Model-Agnostic Meta-Learning (MAML) game. At each iteration i, the surrogate pool is dynamically partitioned into an inner support set S_i and a disjoint held-out query model q_i. Across K inner steps, support gradients are summed prior to the nonlinear sign(·) operator—acting as a cross-architecture phase filter that cancels discordant high-frequency noise—before the held-out query architecture q_i evaluates whether the resulting inner proposal x_{i,K} actually increases loss on an architecture omitted from the inner trajectory.',
        zh: '更进一步剖析，即便把手中多个白盒替代模型的损失简单求平均做静态集成优化（即直接最大化 (1/M) Σ_m L_m），依然无法根治稀疏像素的跨族过拟合。原因在于静态集成自始至终暴露的是同一张固定的联合损失曲面，离散优化器依然能利用少数像素“死记硬背”这几个固定模型交集处的局部高曲率捷径。SAM 的核心突破在于借用模型无关元学习（MAML）的双层博弈思想，在所有分类器权重全程冻结的前提下，把每一次迭代都构造成一场动态轮换考官的“内层训练—外层留一测试”：每轮从替代池中随机抽取内层支持集 S_i，并留出一个完全不参与内层更新的异构查询模型 q_i。内层 K 步先将支持集各模型的归一化输入梯度在符号算子 sign(·) 之前连续加权求和——像跨架构相干滤波器一样先行抹平正负方向分歧的高频毛刺；紧接着由从未参与内层寻优的留一查询模型 q_i 在内层终点 x_{i,K} 处检验外层梯度，并将查询梯度回代作用于本轮起点 x_i，从而在机制上淘汰一切仅对内层支持组生效的局部虚假捷径。',
      },
      {
        en: 'Crucially, because rotating query architectures uncover new cross-backbone vulnerability regions from episode to episode, the set of k active pixels cannot be frozen to an initial mask; coordinates must be free to migrate dynamically across the image plane. SAM pairs its bi-level meta-update with an exact, closed-form Frobenius projection operator 𝒫 onto the joint spatial-pixel ℓ₀ ≤ k and channel-wise ℓ∞ ≤ ε constraint set. Exploiting the exact pixel-wise additivity of squared Frobenius norm, 𝒫 computes each pixel’s net three-channel clipped error reduction S_p in closed form and retains the global top-k spatial locations at every outer step—continuously concentrating the sparse budget onto shared semantic decision contours.',
        zh: '与此同时，既然每一轮轮换的外层查询模型都会在全图平面上指出新的跨架构脆弱区域，稀疏像素的支撑集位置就绝不能被早期迭代锁死，而必须允许在空间平面上动态优胜劣汰。为此，SAM 将双层元梯度更新与联合（空间像素级 ℓ₀ ≤ k，通道级 ℓ∞ ≤ ε）约束集上的闭式 Frobenius 投影算子 𝒫 紧密耦合：利用平方 Frobenius 距离在每个空间像素 (h, w) 三通道上的精确可加分解，一步算出保留并截断任意像素所能挽回的净平方误差削减量 S_p，在每一轮外层步结束时以毫秒级复杂度重选全局最优的前 k 个空间像素，驱动稀疏预算在迭代中不断向各网络家族共有的语义轮廓收敛。',
      },
    ],
  },
};
