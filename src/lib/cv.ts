import {papers, projects} from './content';

export type CVText = {en:string; zh:string};
export type CVBullet = {label:CVText; text:CVText};
export type CVResearchEntry = {paper:typeof papers[number]; keywords:CVText; topic:CVText; role:CVText; intro:CVText; bullets:CVBullet[]; result?:CVText};
export const cvResearch:CVResearchEntry[] = [
 {
  paper:papers[0],
  keywords:{zh:'条件嵌入优化 · 子空间投影 · 自适应引导 · DDIM 反演',en:'Condition embedding optimization · Subspace projection · Adaptive guidance · DDIM inversion'},
  topic:{zh:'扩散模型的条件学习与轨迹控制',en:'Condition learning and trajectory control for diffusion models'},
  role:{zh:'第一作者',en:'First author'},
  intro:{zh:'针对扩散去噪中水印信号持续衰减，以及额外水印引导干扰文本条件的瓶颈，提出联合条件学习与轨迹感知控制的生成式水印方法，在保持场景构图与视觉保真度的同时提升鲁棒性。',en:'Diffusion watermarks decay across denoising steps and conflict with text conditioning. TIDE pairs learned intermediate-latent injection with trajectory-aware guidance projection, raising robustness while preserving scene layout and visual fidelity.'},
  bullets:[
   {label:{zh:'参数高效的水印条件学习',en:'Parameter-efficient watermark condition learning'},text:{zh:'在扩散中间时刻的潜变量频域注入水印，冻结预训练 VAE、U-Net 和文本编码器，联合学习水印频谱与辅助条件嵌入；结合短程水印重建、完整采样内容一致性、检测间隔和扰动能量约束，使水印信号在后续去噪过程中持续保留。',en:'Injected a Fourier-domain watermark into an intermediate diffusion latent. Froze the pretrained VAE, U-Net, and text encoder while jointly learning the watermark spectrum and an auxiliary condition embedding, constrained by short-horizon reconstruction, full-sampling content consistency, detection margin, and perturbation energy.'}},
   {label:{zh:'基于引导分解的轨迹控制',en:'Trajectory control through guidance decomposition'},text:{zh:'将无条件、文本和水印三路噪声预测分解为独立引导残差，利用历史文本引导方向估计局部语义更新子空间，通过投影抑制水印残差中的冲突分量；进一步根据轨迹曲率、方向重叠与残差强度动态调整水印引导预算，减少附加条件对原始生成方向的干扰。',en:'Decomposed unconditional, text, and watermark noise predictions into separate guidance residuals, projecting out components aligned with the local semantic-update subspace estimated from past text directions. Adapted the watermark guidance budget to trajectory curvature, directional overlap, and residual strength.'}},
   {label:{zh:'反演检测与跨模型验证',en:'Inversion-based detection & cross-model evaluation'},text:{zh:'从最终图像执行部分 DDIM 反演，恢复水印注入时刻的潜变量并进行频域匹配检测。在 Stable Diffusion 1.5/2/2.1 上验证不同提示词分布与注入时刻的适用性；其中 SD 2.1 七类攻击下，平均 **TPR@1%FPR 达 98.6%**，较 ROBIN 的 82.5% 提升 **16.1 个百分点**，CLIP 为 0.403，与无水印生成相当。',en:'Applied partial DDIM inversion to recover the injection-time latent for frequency-domain matching across Stable Diffusion 1.5/2/2.1. Across seven attacks on SD 2.1, mean **TPR@1%FPR reached 98.6%**, beating ROBIN’s 82.5% by **16.1 percentage points** with CLIP at 0.403 (comparable to unwatermarked generation).'}},
  ],
 },
 {
  paper:papers[1],
  keywords:{zh:'随机二值优化 · ARM 梯度估计 · ℓ₀ 约束 · 二分剪枝',en:'Stochastic binary optimization · ARM gradient estimation · ℓ₀ constraints · Binary-search pruning'},
  topic:{zh:'离散坐标选择与连续扰动的联合优化',en:'Joint optimization of discrete coordinate selection and continuous perturbation'},
  role:{zh:'第一作者 · Oral',en:'First author · Oral'},
  intro:{zh:'针对稀疏攻击中离散坐标选择不可导且与扰动幅度紧耦合的瓶颈，将 ℓ₀ 目标转化为随机二值优化，无需 ℓ₁ 松弛即可直接学习坐标选择概率。',en:'Discrete coordinate selection in ℓ₀ attacks is non-differentiable and coupled with perturbation magnitude. Reformulated the objective as stochastic binary optimization to learn selection probabilities directly without ℓ₁ relaxation.'},
  bullets:[
   {label:{zh:'随机二值分解与无偏梯度',en:'Stochastic factorization & unbiased gradients'},text:{zh:'将扰动分解为伯努利二值掩码与连续幅度，以 ARM 无偏梯度估计更新选择概率，与幅度梯度下降交替求解；使离散位置搜索与连续更新共同优化攻击目标。',en:'Factorized perturbations into Bernoulli masks and continuous magnitudes, alternating unbiased ARM gradient estimates for selection probabilities with gradient descent on magnitudes to jointly optimize location and strength.'}},
   {label:{zh:'动态阈值与二分剪枝',en:'Dynamic thresholding & binary-search pruning'},text:{zh:'基于第 k 大选择概率构造动态阈值，再通过二分搜索剪除冗余修改；在扰动幅度约束下保持攻击成功，并在 CIFAR-10、ImageNet 上验证定向与非定向攻击。',en:'Derived a dynamic threshold from the k-th largest selection probability and applied binary search to prune redundant pixels under amplitude caps across targeted and untargeted CIFAR-10 and ImageNet attacks.'}},
  ],
  result:{zh:'CIFAR-10 定向攻击、ε = 255 下，攻击成功率 100%；平均修改量 ℓ₀ 从 GreedyFool 的 48.99 降至 14.88，减少 69.6%。',en:'On targeted CIFAR-10 at ε = 255, achieved 100% success with mean ℓ₀ of 14.88 versus GreedyFool’s 48.99—a 69.6% reduction.'},
 },
];

export const cvCollaboration:CVResearchEntry = {
 paper:{...papers[2],shortTitle:'SAM'},
 topic:{zh:'面向跨模型迁移的稀疏扰动优化',en:'Sparse perturbation optimization for cross-model transfer'},
 role:{zh:'第三作者',en:'Third author'},
 keywords:{zh:'跨模型元学习 · 集成梯度 · ℓ₀ 投影 · 黑盒迁移',en:'Cross-model meta-learning · Ensemble gradients · ℓ₀ projection · Black-box transfer'},
 intro:{zh:'针对稀疏扰动易过拟合源模型、黑盒迁移性骤降的问题，将跨模型元学习与约束稀疏投影结合，在有限像素预算下保留跨模型迁移信息。',en:'Sparse perturbations readily overfit a single surrogate model and collapse under black-box transfer. Combined cross-model meta-learning with constrained projection to retain transferable signal within tight pixel budgets.'},
 bullets:[
  {label:{zh:'跨模型元学习任务',en:'Cross-model meta-learning'},text:{zh:'从替代模型池随机采样元学习任务，在支持模型上聚合集成梯度进行多步更新，再通过留出模型的元测试反馈优化扰动；反复切换模型组合，减少对单一模型梯度方向的依赖。',en:'Sampled tasks from a surrogate pool, aggregated support-model gradients for multi-step updates, and refined perturbations via meta-testing on a held-out model to reduce reliance on any single model’s gradient direction.'}},
  {label:{zh:'联合约束投影与稀疏化',en:'Constrained projection & sparsification'},text:{zh:'每轮更新后，将全局扰动投影到同时满足像素数量与幅度约束的可行域；按像素对投影误差的改善排序保留前 k 项，在控制修改数量的同时尽量保留跨模型迁移信息。',en:'Projected each global perturbation onto joint pixel-count and magnitude constraints, ranking pixels by projection-error reduction to retain the top k and preserve transfer signal within the sparsity budget.'}},
 ],
 result:{zh:'CIFAR-10 非定向攻击、ε = 255、50 像素预算下，六个黑盒模型平均 ASR 为 85.5%，单模型 SA 基线为 68.4%。',en:'On untargeted CIFAR-10 at ε = 255 with a 50-pixel budget, mean ASR across six black-box models reached 85.5%, versus 68.4% for the single-model SA baseline.'},
};

export const cvIndustry = {
 title:{zh:'变电巡检视觉分析系统关键技术自主化研究与应用',en:'IS-6000/VAS · Visual analysis for substation inspection'},
 scope:{zh:'视觉算法开发 · 国产化视觉分析系统',en:'Visual algorithm development · Domestic hardware and software'},
 intro:{zh:'围绕变电站巡检中的细微缺陷稀缺漏检、光照与环境干扰误报及跨站点泛化瓶颈，负责 IS-6000/VAS 工业视觉算法与系统研发，贯通国产软硬件平台上的训练、评测与现场部署。',en:'Substation inspection faces scarce subtle defects, lighting- and weather-induced false alarms, and cross-site shift. Developed industrial vision algorithms and the IS-6000/VAS system across training, evaluation, and domestic hardware/software rollout.'},
 bullets:[
  {label:{zh:'先验引导与多帧缺陷识别',en:'Prior-guided & multi-frame defect detection'},text:{zh:'针对细微缺陷样本稀缺且易被设备纹理掩盖的问题，将站点环境、设备结构与缺陷语义编码为动态文本先验并与视觉特征融合；结合多帧时序上下文交叉校验候选区域，提升复杂成像条件下的检测稳定性。',en:'Encoded site context, equipment structure, and defect semantics as dynamic text priors fused into visual features, verifying candidates across consecutive frames to stabilize subtle-defect detection under variable imaging.'}},
  {label:{zh:'解耦表征与联合判别',en:'Disentangled representation & joint scoring'},text:{zh:'将设备部件、缺陷判别与运行状态拆分建模，隔离固有结构纹理和光照变化对缺陷判断的干扰；通过跨尺度特征核验与多任务置信度融合，压低复杂背景下的误报与漏检。',en:'Separated component, defect, and operating-state representations to isolate defect cues from structural textures and lighting shifts, combining cross-scale checks with multi-task confidence fusion to cut false alarms and misses.'}},
  {label:{zh:'跨站点适配与现场试点',en:'Cross-site adaptation & field rollout'},text:{zh:'打通站点场景匹配、离线评测、灰度发布、现场推理与难例回流闭环，支撑不同变电站的模型选型与持续迭代。系统已在新疆、山东、辽宁多地试点部署，于 2026 年 6 月通过中国电机工程学会鉴定，项目技术成果获评**“国际领先水平”**。',en:'Connected scene matching, offline evaluation, staged rollout, field inference, and hard-case feedback across substations. Piloted in Xinjiang, Shandong, and Liaoning; appraised by the Chinese Society for Electrical Engineering in June 2026 as **“internationally leading.”**'}},
 ],
};

type CVProjectEntry = {project:typeof projects[number]; contributions:CVBullet[]};

export const cvProjects:CVProjectEntry[] = [
 {
  project:projects.find(project=>project.slug==="personal-agent")!,
  contributions:[
   {
    label:{en:'Scoped Capability & Grounded Memory Architecture',zh:'能力隔离与可溯源记忆架构'},
    text:{en:'Decoupled versioned agent workflows from workspace runtime permissions under a **least-privilege execution model**, pairing context-isolated retrieval with verifiable source-passage citation grounding across private and collaborative channels.',zh:'构建版本化工作流与工作空间运行时权限解耦的**最小权限执行模型**，结合跨会话记忆隔离与原文级引文核验，保障私有与协作场景下的受控检索与事实可溯源。'},
   },
   {
    label:{en:'Fault-Tolerant Long-Horizon Orchestration',zh:'容错长程编排与副作用治理'},
    text:{en:'Designed a stateful workflow runtime supporting **fine-grained checkpoint recovery**, contract-bound human-in-the-loop approval gates, and safe reconciliation semantics that prevent duplicate external side effects across restarts.',zh:'设计面向长程任务的状态化编排运行时，支持**细粒度断点恢复**、绑定执行契约的人机协同审批门控，以及服务重启后防止外部副作用重复触发的安全对账机制。'},
   },
   {
    label:{en:'Autonomous Topic Monitoring & Auditable Replay',zh:'持续信源追踪与可审计轨迹回放'},
    text:{en:'Built a continuous research-monitoring and synthesis pipeline decoupling background briefing generation from multi-channel delivery, linking every delivered report to a **step-by-step auditable execution trace**.',zh:'研发持续信源追踪与研究简报生成管线，将后台综合分析与多渠道消息投递解耦，使每份交付报告均关联**可逐帧回查的完整执行轨迹**。'},
   },
  ],
 },
 {
  project:projects.find(project=>project.slug==="originmark")!,
  contributions:[
   {
    label:{en:'Multi-Paradigm Heterogeneous Provenance Architecture',zh:'多范式异构图像水印与溯源架构'},
    text:{en:'Unified frequency-domain, deep neural, and **diffusion-trajectory (TIDE)** watermarking within one provenance platform, isolating heterogeneous compute runtimes by failure boundary while preserving deterministic visual fidelity.',zh:'在同一溯源平台内统一频域经典水印、深度神经水印与**扩散轨迹水印（TIDE）**，按故障边界隔离异构计算运行时，兼顾系统高可用与端到端视觉保真度。'},
   },
   {
    label:{en:'Closed-Loop Content Credential Issuance',zh:'闭环内容凭证签发与并发一致性控制'},
    text:{en:'Architected a **two-stage attestation workflow** coupling pre-release perceptual and watermark readback gating with **C2PA cryptographic signing** and distributed concurrency control for reliable publishing.',zh:'设计“发布前感知质量与水印回读门控 + **C2PA 密码学签发**”的两阶段凭证发布流程，配合分布式任务并发控制，保障高吞吐签发的一致性与可靠性。'},
   },
   {
    label:{en:'Orthogonal Multi-Signal Provenance Auditing',zh:'多维解耦溯源核验与校准评估体系'},
    text:{en:'Formulated an independent three-axis verification framework decoupling **watermark evidence**, **signature integrity**, and **issuer trust**, paired with detector-calibrated confidence reporting and offline-verifiable audit bundles.',zh:'构建将**水印信号证据**、**签名完整性**与**签发方信任**相互解耦的三维核验框架，结合检测器校准置信度评估与可离线复核的批量审计包。'},
   },
  ],
 },
 {
  project:projects.find(project=>project.slug==="epub-toolkit")!,
  contributions:[
   {
    label:{en:'Lossless Multi-Volume Compilation & Deduplication',zh:'无损多卷合集编译与内容级资源去重'},
    text:{en:'Engineered an EPUB 2/3 compilation system resolving cross-volume namespace and hierarchy collisions while **deduplicating shared media and typography** without losing per-volume asset provenance.',zh:'构建 EPUB 2/3 合集编译引擎，自动消解多卷图书的命名空间与目录层级冲突，并在保留分卷资源归属的前提下实现**共享图像与字体的无损去重**。'},
   },
   {
    label:{en:'Reversible Structural & Reference Canonicalization',zh:'可逆结构归约与单卷精确还原'},
    text:{en:'Designed a **bi-directional document transformation protocol** normalizing relative resource graphs and hierarchical tables of contents during compilation, enabling exact single-volume reconstruction from merged anthologies.',zh:'设计**双向可逆的文档结构与引用归约协议**，在重排跨卷章节目录与样式引用后，仍支持从编译合集中精确拆分并还原任意独立单卷。'},
   },
   {
    label:{en:'Local-First Streaming Pipeline & Standards Conformance',zh:'本地流式异步处理与跨实现标准校验'},
    text:{en:'Built a non-blocking, privacy-preserving browser processing pipeline for large illustrated publications, verified through **cross-implementation round-trip equivalence** and strict **EPUBCheck** standards validation.',zh:'打造纯本地、非阻塞的大型图文出版物异步处理管线，通过**跨语言实现往返一致性验证**与严格的 **EPUBCheck** 行业规范测试。'},
   },
  ],
 },
];
