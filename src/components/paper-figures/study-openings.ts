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
        en: 'To build physical intuition, think of reverse diffusion sampling as constructing a sculpture from fog in 50 sequential passes. During the earliest high-noise steps (t = 50 down to 40), the U-Net cannot see fine eyelashes or paint reflections yet—it is making global topological decisions: where the horizon sits, whether a sports car faces left or right, and how large the subject is in the frame. Overwriting concentric Fourier bands directly inside the initial Gaussian noise z_T (as Tree-Ring does) perturbs the foundation before the first brick is laid. Deterministic ODE steps then amplify that early mid-frequency phase shift across the entire trajectory, rotating object pose or rearranging scene layout even though every prompt token and seed bit stayed identical.',
        zh: '我们可以先借用一个直观的“雾中塑像”类比来理解扩散模型的采样动力学。在从纯高斯噪声 z_T 走向清晰图像 x_0 的 50 步去噪过程中，不同时间步承担着截然不同的空间职责：最早期的高噪声步（如第 50 步至第 40 步）根本看不清车漆反光或轮胎纹理，网络此时正在做全局拓扑决策——地平线在哪里、主体占多大比例、跑车是车头朝前还是车尾朝外。以 Tree-Ring 为代表的初始潜变量方法直接在第 T 步的高斯噪声频域覆写同心环密钥，就相当于在浇筑地基前挪动了承重柱相位；哪怕提示词和随机种子分毫不差，这处早期中低频改动也会在后续五十步非线性积分中被层层放大，最终生成一张构图截然不同的画面。',
      },
      {
        en: 'Once we see why t = T perturbs global layout, a natural idea follows: let ordinary text-guided denoising run undisturbed from T down to an intermediate step τ (say τ = 35 out of 50) until the coarse silhouette and camera pose have locked in, and inject the Fourier watermark ring there. Yet this immediately hits a second wall. Across the remaining steps (τ → 0), classifier-free guidance (CFG) amplifies prompt residuals by a factor of s ≈ 7.5 at every step, acting like a strong restoring current that pulls modified frequencies back toward the unmarked text manifold and erodes raw mid-step edits.',
        zh: '看清了“地基偏移”的根源后，一个非常自然的思路便浮出水面：既然前段步骤负责定构图，那我们干脆让前段采样（T → τ）完全不加干预地按原始种子自然收敛，等跑车的正前视角与车身轮廓在第 τ 步已经稳稳立住之后，再切入频域替换一小圈傅里叶系数。然而实验表明，单靠“推迟写入”立刻会撞上第二堵墙：在剩余的 τ → 0 去噪进程中，强度高达 s ≈ 7.5 的分类器自由文本引导（CFG）每一步都在强力修正潜变量使其贴合文本流形，没有后续保护的中途水印就像写在沙滩上的字，几轮迭代后便被文本残差冲刷得难以检出。',
      },
      {
        en: 'Conversely, if we naively add a fixed auxiliary watermark guidance term alongside text guidance during τ → 0, whenever the two residual vectors point in opposing directions they tug against each other—introducing ringing artifacts or drifting away from the reference texture. TIDE resolves both halves of this dilemma: it jointly learns a mid-step Fourier template W with a continuous watermark condition c_wm anchored to both short- and long-horizon image fidelity, and during sampling projects every watermark update onto the subspace strictly orthogonal to recent text-guidance directions while throttling step budgets whenever trajectory curvature spikes.',
        zh: '反过来，如果我们在 τ → 0 期间简单粗暴地给水印加上固定权重的辅助引导，一旦水印残差方向与当前文本细化方向成钝角甚至反向，两股力量就会在同一片特征子空间里正面对抗，轻则拉低图像清晰度，重则再次引发局部结构畸变。TIDE 的核心突破正在于把“中途怎么写”与“后续怎么护”统一成一套自洽机制：一方面在第 τ 步联合优化共轭对称频域模板 W 与连续辅助条件 c_wm，用即时单步解码与终态完整成图双重损失锁住画质；另一方面在采样推进时，实时将水印引导投影至近期文本方向子空间的正交补空间内，并随轨迹转折曲率自适应收放预算，让水印信号只沿着“不改动文本语义”的自由度稳健传播。',
      },
    ],
  },
  sasbo: {
    title: {
      en: 'Intuitive Foundation: The Combinatorial Explosion of ℓ₀ Sparsity and Why Relaxations Miss Synergies',
      zh: '直观理解：ℓ₀ 稀疏选择的组合爆炸困境，以及为什么凸松弛与贪心法会错失最优解？',
    },
    questions: [
      {
        en: 'On a tiny 32 × 32 RGB image (3,072 channels), how hard is it really to find the 4 exact channel edits that flip a deep classifier?',
        zh: '哪怕只在一张极小的 32 × 32 彩色图（共 3,072 个通道）上寻找最关键的 4 个改动通道，穷举子集的空间究竟有多庞大？',
      },
      {
        en: 'Why do classical workarounds—relaxing ℓ₀ to an ℓ₁ lasso penalty or picking pixels greedily one by one—systematically use 3× more coordinates than necessary?',
        zh: '为什么把 ℓ₀ 松弛为 ℓ₁ 惩罚、或者按单步梯度幅值逐点贪心挑选，最终所需的改动坐标数往往比真实最优解多出两三倍？',
      },
      {
        en: 'How can we optimize discrete {0, 1} switches with gradient descent without relaxing the switches into fractional numbers during forward evaluation?',
        zh: '既然 {0, 1} 离散开关不可求导，我们怎样在不把掩码变成小数的情况下，用低方差无偏梯度直接训练每个坐标的选中概率？',
      },
    ],
    paragraphs: [
      {
        en: 'Let us start with a concrete back-of-the-envelope count. Even a small CIFAR-10 image of size 32 × 32 × 3 contains d = 3,072 individual color-channel entries. Suppose just k = 4 channel tweaks suffice to flip a classifier’s prediction: the number of candidate 4-element subsets is C(3072, 4) ≈ 3.7 × 10¹²—nearly four trillion discrete combinations! On a standard 224 × 224 × 3 ImageNet photograph (d = 150,528), selecting 50 entries spans more combinations than atoms in the observable universe. Unlike ℓ₂ or ℓ∞ perturbations that nudge every pixel smoothly down a continuous slope, exact ℓ₀ sparsity asks a discrete "which switches should exist at all?" question.',
        zh: '不妨先做一个最直观的数量级估算。哪怕是一张分辨率仅有 32 × 32 × 3 的 CIFAR-10 小图，展开后也包含 d = 3,072 个独立的颜色通道坐标。假设只需改动其中 k = 4 个通道就能让深度分类器改判，所有可能的 4 通道子集数量高达 C(3072, 4) ≈ 3.7 × 10¹²——接近四万亿种组合！若换作一张 224 × 224 × 3 的标准 ImageNet 图像（d = 150,528）并挑选 50 个通道，子集规模更是远超可观测宇宙的原子总数。这正是 ℓ₀ 稀疏对抗攻击与常规 ℓ₂ / ℓ∞ 攻击的本质分野：后者只需顺着连续斜坡微调全图像素，而 ℓ₀ 面对的是硬生生的离散组合筛选。',
      },
      {
        en: 'Faced with zero derivatives on {0, 1} gates, prior methods rely on two intuitive compromises—and both pay a heavy price. The first compromise replaces ℓ₀ with the convex ℓ₁ norm Σ |δ_j|. Because ℓ₁ penalizes amplitude linearly, it shrinks the very high-leverage channel excursions needed to cross a nonlinear decision boundary, forcing more coordinates to turn on to compensate. The second compromise is greedy coordinate search (as in GreedyFool): compute the input gradient once, lock in the steepest pixel, recompute, and repeat. Greedy search suffers from two blind spots: it misses "lock-and-key" pairs of channels whose individual slopes look modest but whose joint perturbation crosses a curved boundary shortcut, and it can never un-pick early scaffolding pixels that become dead weight once stronger late coordinates appear.',
        zh: '面对离散 {0, 1} 开关处处导数为零的难题，传统方法主要走两条妥协路线，但都付出了高昂的稀疏度代价。第一条路线是用连续可导的 ℓ₁ 范数（绝对值之和）近似替代 ℓ₀：然而 ℓ₁ 会无差别地惩罚扰动幅度本身，把少数关键位置突破决策边界所必需的大幅度改动强行压扁，迫使优化器激活更多次要坐标来凑够分类边界位移。第二条路线是逐点贪心搜索（如 GreedyFool）：每步挑当前输入梯度最大的一个位置加入集合。贪心策略存在两大盲区：一是看不见“钥匙配锁芯”式的组合效应——两个单独梯度平平的通道同时翻转可能直接击穿非线性分类面；二是“只进不出”的路径依赖——早期为了铺路选入的过渡性坐标，在后期核心协同坐标就位后早已沦为冗余，却依然白白占据着 ℓ₀ 名额。',
      },
      {
        en: 'SASBO refuses to relax binary gates into continuous fractions. Instead, it writes the perturbation explicitly as δ = M ⊙ E, keeping M ∈ {0, 1}^d strictly binary on every forward pass through the classifier while treating each gate M_j as a Bernoulli coin flip with learnable probability p_j = σ(φ_j). Using the antithetic Augment-Reinforce-Merge (ARM) estimator to update φ on whole masks simultaneously, alternating with bounded projected-gradient updates on amplitudes E ∈ [−ε, ε]^d, and finishing with probability-ranked binary prefix pruning, SASBO captures multi-coordinate synergies while stripping away every redundant entry.',
        zh: 'SASBO 选择正面求解离散问题而不做凸松弛妥协：它将扰动显式拆解为二值坐标开关 M ∈ {0, 1}^d 与连续有界幅度 E ∈ [−ε, ε]^d 的逐元素乘积 δ = M ⊙ E。每次送入分类器计算损失时，M 始终是纯粹的 0/1 掩码，绝不引入半开半闭的模糊状态；而在参数层，每个坐标开关被建模为服从伯努利分布 p_j = σ(φ_j) 的随机门控。借助成对整张掩码抽样的无偏 ARM 梯度估计器捕捉多点协同效应，配合连续幅度的交替精修以及收敛后的概率排序二分前缀剪枝，SASBO 在完全相同成功率下将 CIFAR-10 非定向改判的平均改动通道数直接压低至 3.95 个。',
      },
    ],
  },
  'sparse-meta-learning': {
    title: {
      en: 'Intuitive Foundation: Why Sparse Pixels Overfit One Backbone—and How Meta-Episodes Generalize',
      zh: '直观理解：为什么稀疏像素极易过拟合单一网络，以及“模拟大考”如何炼成黑盒迁移？',
    },
    questions: [
      {
        en: 'Why do dense ℓ∞ adversarial examples transfer reasonably across CNNs, whereas restricting changes to k = 50 pixels makes single-model attacks collapse on unseen architectures?',
        zh: '为什么允许改动全图像素的稠密 ℓ∞ 对抗样本还能较好地跨模型迁移，一旦把预算卡死在最多改动 k = 50 个像素，单模型方法在未知黑盒网络上就会大幅失效？',
      },
      {
        en: 'Why isn’t simple ensemble averaging across accessible surrogates enough—what extra signal does holding one surrogate out as a rotating "query exam" provide?',
        zh: '既然有多个白盒替代模型，为什么不能简单把它们的损失加起来做常规集成优化，非要在每一轮留出一个模型当“外层模拟考官”？',
      },
      {
        en: 'When an outer meta-step proposes dense RGB updates across the whole image, how do we project back onto at most k spatial pixels without losing multi-channel optimality?',
        zh: '当外层元更新在全图范围提出新的稠密改动方向时，怎样在毫秒内算出严格满足“最多 k 个空间像素且单通道不超 ±ε”的全局最优解？',
      },
    ],
    paragraphs: [
      {
        en: 'Imagine trying to fool six strangers who only glance at an image without ever telling you their scores, while being allowed to repaint at most k = 50 pixels out of 1,024 (or 400 out of 50,176 on ImageNet). When every pixel is allowed to shift (dense ℓ∞), idiosyncratic high-frequency ripples favored by VGG19 average out across thousands of coordinates alongside broad semantic edges shared by ResNets and DenseNets. Under a strict 50-pixel ceiling, however, scarcity turns ruthless: a single-surrogate optimizer greedily spends almost all 50 slots exploiting sharp local filter resonances unique to VGG19’s plain 3 × 3 convolutions. On VGG19 itself success hits 91.8%, yet when that exact image meets ResNet50’s skip-connected residual blocks, success plunges to 64.3%.',
        zh: '我们可以把稀疏黑盒迁移想象成一场苛刻的“盲测博弈”：面对六个完全未知、连置信度分数都不返回的黑盒分类器，你最多只能修改整张图里的 k = 50 个空间像素。在全图像素都能微调的稠密 ℓ∞ 场景下，即便部分梯度浪费在了源模型 VGG19 特有的高频纹理癖好上，成千上万个像素的集体偏移依然能顺带推跨其他架构共享的语义特征边界。然而一旦预算收紧到 50 个像素，名额稀缺性会将过拟合急剧放大——单模型优化器会把几乎全部 50 个宝贵名额精准投向 VGG19 纯叠层 3 × 3 卷积核最敏感的局部高频尖峰：在 VGG19 自身上成功率高达 91.8%，可一旦送入带跨层恒等残差连接的 ResNet50，成功率便骤降至 64.3%。',
      },
      {
        en: 'Even naive static ensembling—averaging losses over all available white-box models at once—still permits the sparse set to memorize the specific union of those fixed backbones. SAM borrows the core philosophy of Model-Agnostic Meta-Learning (MAML): instead of treating all surrogates as one static training set, every iteration simulates a miniature "train-on-support, test-on-unseen-query" transfer episode while keeping all neural network weights strictly frozen. Four sampled support models first aggregate normalized gradients before taking the sign—cancelling discordant high-frequency noise—and then a fifth held-out query architecture (say ResNet152, omitted from the inner steps) evaluates whether the resulting proposal actually increases loss on an unseen family.',
        zh: '更进一步看，哪怕把手里几个白盒替代模型的损失简单求平均做静态集成，稀疏像素集依然可能“死记硬背”这几个固定模型的联合边界捷径。SAM 的核心巧思在于引入元学习（Meta-Learning）的“留一模拟考”范式：在分类器参数全程冻结的前提下，每一轮迭代都将替代池动态切分为“内层支持组 S_i”与互斥的“外层留一查询模型 q_i”。内层 K 步先将支持组各模型的归一化输入梯度加权求和再取符号，像低通滤波器一样抵消单模型特有的正负梯度毛刺；紧接着用本轮从未参与内层更新的查询模型 q_i 在候选点上检验跨架构梯度并回代更新本轮起点——只有真正能跨网络家族生效的像素改动，才能通过这场轮换考官的检验。',
      },
      {
        en: 'Finally, dynamically rotating query models means the optimal set of k spatial pixels must be free to migrate across the image from episode to episode rather than staying locked to round-one positions. SAM pairs its bi-level meta-update with an exact, closed-form Frobenius projection onto the joint spatial-ℓ₀ and channel-ℓ∞ constraint set, ranking every pixel by its true clipped three-channel error reduction S_i so pixel slots continuously reallocate toward the highest cross-backbone leverage.',
        zh: '与此同时，既然每一轮外层查询都会在全图范围指出新的跨架构脆弱区域，稀疏像素的位置就不能被第一轮掩码永久锁死，而必须允许优胜劣汰地动态迁移。为此，SAM 将双层元梯度步与空间像素级（ℓ₀ ≤ k, ℓ∞ ≤ ε）约束下的闭式 Frobenius 投影紧密结合：利用目标函数在像素维度上的精确可加分解，一步算出每个空间位置在扣除 ±ε 截断损耗后的真实三通道平方误差净收益 S_i，每轮动态重选全局最优的前 k 个像素，最终在六个完全独立的黑盒架构上将平均攻击成功率从 68.4% 大幅推升至 85.5%。',
      },
    ],
  },
};
