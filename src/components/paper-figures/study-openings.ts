export const studyOpenings = {
  tide: {
    title: {
      en: 'Why Initial-Noise Watermarking Perturbs Composition—and Why Mid-Step Guidance Still Collides',
      zh: '为什么初始噪声水印会破坏全局构图，而单纯推迟注入仍会引发语义冲突',
    },
    paragraphs: [
      {
        en: 'In text-to-image diffusion models, reverse sampling exhibits a strong coarse-to-fine hierarchy: early high-noise steps establish global object pose, camera framing, and spatial layout, while middle and late steps progressively resolve geometry, lighting, and surface texture. Methods such as Tree-Ring overwrite concentric Fourier bands directly inside the initial Gaussian latent z_T. Because deterministic ODE/SDE trajectories amplify early low- and mid-frequency perturbations, altering z_T shifts the entire trajectory from step T onward—frequently flipping a car from front view to rear view or rearranging scene subjects relative to an unmarked run under the exact same prompt and seed.',
        zh: '在文生图扩散模型中，逆向去噪天然遵循“由粗到细”的频率演化规律：早期高噪声步决定了主体朝向、镜头景别与全局空间构图，中后期步骤则逐步细化局部几何结构、光影与表面纹理。以 Tree-Ring 为代表的初始潜变量方法直接在起始高斯噪声 z_T 的频域覆写同心环图案；由于采样轨迹对初始中低频扰动高度敏感，从第 T 步开始的微小频谱改写会被后续数十步非线性去噪持续放大，导致相同提示词与随机种子下的主体姿态发生翻转（例如跑车由正前视角变为车尾视角）或场景布局显著偏移。',
      },
      {
        en: 'Delaying watermark injection until an intermediate step τ allows the sampler to lock in coarse scene composition first—yet mid-trajectory injection introduces an immediate second dilemma. During the remaining denoising steps (τ → 0), strong classifier-free text guidance (CFG) continually pushes the latent toward the prompt manifold, eroding unguided spectral marks; conversely, adding naive fixed-weight watermark guidance fights directly against text residuals and degrades visual detail. TIDE resolves both halves of this trade-off: it jointly optimizes a conjugate-symmetric Fourier ring and an auxiliary watermark embedding at step τ against both immediate and full-trajectory fidelity anchors, then projects every post-injection watermark update onto the orthogonal complement of recent text-guidance directions while scaling its budget by trajectory curvature.',
        zh: '将水印写入推迟至中间去噪步 τ 虽然能保住已成形的粗粒度构图，却会立刻引出第二重矛盾：在剩余去噪阶段（τ → 0）中，高强度的分类器自由文本引导（CFG）会不断冲刷潜变量，使未经保护的中途频域水印在成图前迅速衰减；反过来，若在每一步强行叠加固定权重的水印引导，两路残差又会在同一特征方向上正面对抗，造成局部伪影与语义失真。TIDE 从轨迹动力学层面同时解开了这两重死结：一方面在第 τ 步联合学习共轭对称频域图案与连续辅助条件，利用短程单步解码与长程完整成图双锚点约束写入失真；另一方面在采样推进时将水印残差实时投影至近期文本方向张成子空间的正交补空间，并结合冲突度与轨迹曲率动态收放引导预算，从而在不偏离原图语义终点的前提下留存高可分性的频谱证据，且核验时仅凭空提示词部分反演即可回读。',
      },
    ],
  },
  sasbo: {
    title: {
      en: 'Combinatorial ℓ₀ Sparsity Without Convex Relaxation or Single-Step Greedy Myopia',
      zh: '摆脱 ℓ₁ 凸松弛与单步贪心短视的精确离散 ℓ₀ 稀疏优化',
    },
    paragraphs: [
      {
        en: 'Unlike ℓ₂ or ℓ∞ adversarial formulations that distribute tiny continuous perturbations across every pixel, the ℓ₀ pseudo-norm counts the exact number of nonzero tensor coordinates—defining a genuinely combinatorial subset-selection problem over thousands of RGB channels. Existing methods typically sidestep non-differentiability in one of two ways: relaxing ℓ₀ into a continuous ℓ₁ penalty (which penalizes large useful amplitudes and still requires heuristic thresholding) or adding pixels one by one via single-step input-gradient rankings (which ignores multi-pixel synergies and traps early greedy choices that become redundant once later coordinates activate).',
        zh: '不同于允许在全图所有像素上平摊微小连续改动的 ℓ₂ 或 ℓ∞ 对抗攻击，ℓ₀ 伪范数直接统计扰动张量中非零通道的精确个数，本质上是一个跨数千乃至数十万维通道的离散组合子集选择问题。既有方法通常借助两条妥协路径规避不可导难题：一是将 ℓ₀ 松弛为连续的 ℓ₁ 绝对值惩罚，但这会同时压制关键位置所需的有效幅度，且最终仍需依赖启发式截断；二是按单步输入梯度幅值逐点贪心累加坐标，这种局部线性近似不仅看不见多通道协同翻转边界的组合效应，还会让早期选入的过渡性像素在后续强协同坐标激活后沦为无法自动退出的冗余负担。',
      },
      {
        en: 'SASBO preserves exact discrete sparsity at every forward pass by factorizing the perturbation into δ = M ⊙ E, where M ∈ {0, 1}^d is a strictly binary coordinate gate and E ∈ [−ε, ε]^d holds bounded continuous amplitudes. By modeling each gate as an independent Bernoulli random variable parameterized by learnable logits φ and estimating gradients via the unbiased Augment-Reinforce-Merge (ARM) antithetic estimator, SASBO evaluates whole-mask interactions directly, alternates mask updates with projected gradient refinement on E, and finishes with probability-ranked logarithmic prefix pruning to strip away every non-essential channel.',
        zh: 'SASBO 通过将扰动显式分解为 δ = M ⊙ E，使每一次分类器前向评估都严格运行在真实的离散二值掩码 M ∈ {0, 1}^d 之上，同时将激活位置上的扰动强度交由有界连续变量 E ∈ [−ε, ε]^d 表达。通过为每个通道引入由 logit 参数 φ 控制的伯努利分布，并利用无偏对偶梯度估计器 ARM 在成对整张掩码上评估损失差分，SASBO 能够在无需额外基线网络的前提下捕捉多坐标组合效应；在与有界连续幅度交替收敛跨过分类边界后，算法进一步依据学到的选中概率降序排列并执行对数级二分前缀搜索，无需任何额外反向传播即可精准剥离全部冗余通道。',
      },
    ],
  },
  'sparse-meta-learning': {
    title: {
      en: 'Why Single-Surrogate Sparse Perturbations Overfit—and How Meta-Query Consensus Transfers',
      zh: '单替代模型稀疏扰动为何极易过拟合，以及元学习留一共识如何实现跨架构迁移',
    },
    paragraphs: [
      {
        en: 'Transfer-based black-box attacks craft perturbations on accessible white-box surrogates hoping they will fool unseen target architectures. While dense ℓ∞ ensembles transfer reasonably well by averaging sign gradients across every pixel, imposing a strict spatial budget of k pixels dramatically sharpens overfitting: each convolutional, residual, or dense-skip backbone concentrates high input sensitivity on slightly different local textures, so spending precious pixel slots on VGG19-specific high-curvature quirks starves cross-architecture features and collapses transfer rates on unseen ResNets or MobileNets.',
        zh: '基于迁移的黑盒对抗攻击依赖在可访问的白盒替代模型上构造扰动，并期望该扰动能直接迁移至完全未知的目标架构。在稠密 ℓ∞ 设置下，全图像素均可参与梯度符号平均，跨模型差异尚能被海量坐标分摊；然而一旦施加“最多仅允许修改 k 个空间像素”的严苛稀疏预算，过拟合便会被急剧放大——普通卷积网（VGG）、残差网络（ResNet）与密集连接网（DenseNet）在局部纹理上的高频曲率峰值位置各不相同，单模型稀疏迭代会把极其宝贵的像素名额耗尽在源模型独有的局部脆弱点上，导致生成的稀疏样本在跨家族黑盒模型上迁移率断崖式下跌。',
      },
      {
        en: 'SAM reformulates sparse black-box transfer as episodic bi-level meta-learning over a frozen surrogate pool. In each episode, inner steps aggregate weighted gradients across a sampled support subset before taking the sign—cancelling discordant single-backbone noise—while the outer step evaluates the resulting candidate on a disjoint held-out query surrogate to test genuine cross-architecture transfer before applying an exact, closed-form pixel-level (ℓ₀, ℓ∞) Frobenius projection.',
        zh: 'SAM 将多替代模型上的稀疏黑盒攻击重构为冻结分类器权重下的双层元学习序列：在每一轮元任务中，内层更新先在随机抽取的支持集模型上对输入梯度加权求和再取符号，以抵消单一骨干网特有的方向振荡；随后外层更新在未参与内层优化的留一查询模型上实测候选图的跨架构损失梯度，只奖励真正具备跨模型泛化效力的特征方向；最后通过精确可加分解的空间像素级（ℓ₀, ℓ∞）闭式投影，保留对稠密元更新平方误差削减量最大的前 k 个空间位置。',
      },
    ],
  },
};
