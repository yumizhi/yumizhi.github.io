type Passage = { en: string; zh: string };
type StudyOpening = { title: Passage; paragraphs: Passage[] };

export const studyOpenings: Record<'tide' | 'sasbo' | 'sparse-meta-learning', StudyOpening> = {
  tide: {
    title: { en: 'Preserving a generation trajectory', zh: '沿生成轨迹保留水印' },
    paragraphs: [
      { en: 'A diffusion sampler starts from noise. At each step the text condition guides a small change to the latent. An early change can alter the composition of the finished image even when the prompt and random seed are held fixed. For provenance, the generator needs to leave a mark that a verifier can later recognize while preserving the image this particular run would have produced.', zh: '扩散采样从噪声开始。每一步，模型根据文本条件调整潜变量。即使提示词和种子固定，早期状态的一点改动也可能改变最终画面的构图。要为生成图像标记来源，需要同时保住两样东西：核验者能识别的信号，以及这一次采样原本会生成的画面。' },
      { en: 'Writing into the initial noise gives the mark the full sampling trajectory to propagate, including the steps that establish layout. A later write preserves those early steps, but leaves fewer updates for the signal to become part of the image. Subsequent text guidance can also compete with the change introduced by the mark.', zh: '在初始噪声中写入，信号可以沿整段轨迹传播，也会参与决定布局的早期更新。推迟写入能保留这段轨迹，代价是留给信号传播的步数变少，后续文本引导还可能与水印引导争用同一方向。' },
      { en: 'TIDE writes a learned template into a selected frequency band at an intermediate step. A second learned condition helps propagate the signal. The sampler uses the recent history of text guidance to decide which part of this auxiliary update to keep and how much weight to give it.', zh: 'TIDE 在一个中间步，将选定频带内的系数替换为学到的模板，再用共同训练的辅助条件引导后续传播。近期文本引导的轨迹提供了一个局部参照，用来判断水印更新能保留哪个方向，以及这一步该给它多少权重。' }
    ],
  },
  sasbo: {
    title: { en: 'Separating location from amplitude', zh: '把改动位置与改动幅度分开' },
    paragraphs: [
      {en: 'Two images can have similar total distortion and very different footprints. A small change at every coordinate touches the whole image. A larger change at a handful of coordinates leaves the rest exactly as it was. The ℓ₀ count records which coordinates changed, irrespective of the size of each nonzero change.', zh: '总失真相近的两幅图，改动范围可能完全不同。给每个通道加一点微扰，会碰到整幅图。只改几个通道，其余位置则能逐值保留。ℓ₀ 统计发生变化的坐标个数，每个非零改动都只计一次。'},
      {en: 'SASBO gives each coordinate two variables. A binary mask decides whether the coordinate can change. A bounded amplitude gives the signed amount when the mask is on. Holding one variable fixed makes the other question easier to ask. The paired masks below show how the method estimates whether opening a gate helps.', zh: 'SASBO 为每个坐标设置两个变量。二值掩码决定能否改动，受限的连续幅度决定打开开关后往哪个方向改、改多少。轮流固定其中一项，就可以分别研究位置和幅度。下文的成对掩码展示如何估计打开某个开关的作用。'}
    ],
  },
  'sparse-meta-learning': {
    title: { en: 'Sparse perturbations across classifiers', zh: '固定像素预算下的跨模型迁移' },
    paragraphs: [
      {en: 'Consider a fixed budget of spatial positions. Each position buys all three color channels at that pixel. A choice that strongly changes one classifier’s output may have little effect on another. A single source-model score gives us no way to see that difference.', zh: '假设预算是五十个空间位置，每个位置包含该像素的三个颜色通道。一组像素可能强烈影响一个分类器，却几乎不改变另一个分类器的输出。只看源模型上的得分，看不到这种差异。'},
      {en: 'SAM rehearses transfer during optimization. In one episode the support models propose an update. A different surrogate, held out of that inner update, evaluates the proposal. The next sparse candidate depends on this second evaluation. Across episodes the roles change, while the spatial budget and per-channel bound stay fixed.', zh: 'SAM 在优化过程中预演迁移。每轮先由支持模型提出更新，再交给未参与这一步的查询模型评估。第二次评估参与决定下一轮稀疏候选。各轮交换模型角色，空间位置预算和每个通道的幅度限制保持一致。'}
    ],
  },
};
