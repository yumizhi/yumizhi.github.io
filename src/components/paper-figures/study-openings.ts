type Passage = { en: string; zh: string };
type StudyOpening = { title: Passage; method: Passage; verification: Passage; paragraphs: Passage[] };

export const studyOpenings: Record<'tide' | 'sasbo' | 'sparse-meta-learning', StudyOpening> = {
  tide: {
    method: { en: 'Writing and propagating the watermark', zh: '水印的写入与传播' },
    verification: { en: 'Verification by partial inversion', zh: '通过部分反演核验水印' },
    title: { en: 'Preserving a generation trajectory', zh: '沿生成轨迹保留水印' },
    paragraphs: [
      { en: 'A diffusion sampler begins from noise and nudges the latent at each step under text guidance, so even a small early perturbation can shift the finished composition when the prompt and seed are fixed. Provenance watermarking therefore faces a coupled requirement: embed a signal a verifier can later detect while preserving the image this run would have produced.', zh: '扩散采样从纯噪声出发，在每一步受文本条件引导微调潜变量；即使提示词与随机种子完全固定，早期状态的一点扰动也足以改变最终构图。因此，生成式水印必须同时满足两项相互制约的目标：留下可供后续识别的溯源信号，并尽量保持本次采样原本会生成的画面。' },
      { en: 'Injecting the mark into the initial noise gives it the full trajectory to propagate, but interferes with the early steps that establish layout. Delaying injection protects those early steps at the cost of fewer remaining updates—and leaves the mark competing with subsequent text guidance.', zh: '若将水印写入初始噪声，信号虽可沿整段轨迹传播，却会直接扰动决定构图的早期步骤。推迟写入能够保护前期轨迹，却压缩了信号融入画面的剩余步数，且后续文本引导仍可能与水印方向发生冲突。' },
      { en: 'TIDE resolves this trade-off by writing a learned template into a selected frequency band at an intermediate step and propagating it with a jointly trained auxiliary condition. At each remaining step, the sampler inspects recent text-guidance directions to project out conflicting components and weight the watermark update accordingly.', zh: 'TIDE 为此在中间步将选定频带的系数替换为学到的模板，并借助联合训练的辅助条件持续引导传播。在后续每一步，采样器利用近期文本引导轨迹作为局部参照，投影去除冲突分量，并自适应分配水印更新权重。' },
    ],
  },
  sasbo: {
    method: { en: 'Binary support and continuous amplitudes', zh: '二值支撑集与连续幅度' },
    verification: { en: 'Reading a channel support map', zh: '通道支撑图的读法' },
    title: { en: 'Separating location from amplitude', zh: '把改动位置与改动幅度分开' },
    paragraphs: [
      { en: 'A perturbation to a color image has both extent and intensity: many channels can shift by a single gray level, or a handful of channels can change substantially. SASBO investigates how classifier predictions respond when changes are confined to a small set of coordinates, counting nonzero entries separately from the bound on each entry’s amplitude.', zh: '彩色图像的扰动同时具有范围与强度：既可以是大量通道各变化一个灰度级，也可以是少数通道发生大幅改动。SASBO 研究当改动被限制在极少坐标上时分类器预测的变化规律，将非零项计数与单项幅度上限分开约束。' },
      { en: 'Because every spatial location in an RGB image holds three channels, modifying red and blue at one pixel occupies two coordinate entries even though both changes appear at a single displayed point. SASBO separates these nonzero coordinate locations (the support) from their signed amplitudes; together, the two specify the perturbation shown in the paper.', zh: '由于 RGB 图像的每个空间位置包含三个通道，同一像素同时改动红、蓝通道时，尽管画面上只表现为一个点，按本文的坐标约定仍计作两个非零项。SASBO 将非零坐标的位置（支撑集）与对应的带符号幅度拆分为两个对象，两者合在一起才完整描述论文示例与原图的差异。' },
    ],
  },
  'sparse-meta-learning': {
    method: { en: 'Model roles and the spatial budget', zh: '模型分工与空间预算' },
    verification: { en: 'Interpreting cross-model transfer', zh: '跨模型迁移的评估范围' },
    title: { en: 'Sparse perturbations across classifiers', zh: '固定像素预算下的跨模型迁移' },
    paragraphs: [
      { en: 'Two classifiers can agree on an image’s label while relying on completely different input features. SAM studies whether a perturbation confined to a fixed number of spatial locations transfers across architectures under a pixel-level budget, where red, green, and blue at one location count as a single group rather than three separate channels.', zh: '两个分类器可以对同一图像给出相同标签，却依赖截然不同的输入特征。SAM 研究限定改动像素个数时，稀疏扰动能否跨架构迁移；其空间预算以像素位置为单位，同一位置的红、绿、蓝三通道合并计作一组，而非逐通道计数。' },
      { en: 'To keep sparse perturbations from overfitting any single source architecture, SAM casts attack construction as a meta-learning loop over a surrogate classifier pool, rotating model roles across episodes before projecting each dense update back onto the pixel and amplitude budgets. Transfer is then measured strictly on unseen target architectures held outside that pool.', zh: '为避免稀疏扰动过拟合于单一源模型，SAM 将扰动构造组织为替代模型池上的元学习循环：在各轮任务中轮换模型分工，并在每轮外层更新后将稠密候选投影回像素与幅度预算；最终迁移率则严格在池外独立目标架构上评估。' },
    ],
  },
};
