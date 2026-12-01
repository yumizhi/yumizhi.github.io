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
      {en: 'SASBO studies sparse changes to an image classifier’s input. Two properties of a change are measured separately. The ℓ₀ count gives the number of coordinates with a nonzero change. The amplitude at each of those coordinates gives its signed change in intensity.', zh: 'SASBO 研究图像分类器在稀疏输入扰动下的表现。这里分别度量改动的范围和幅度。ℓ₀ 计数给出非零改动占用的坐标数；在这些坐标上，幅度描述通道值增加或减少了多少。'},
      {en: 'Equation 2 represents the perturbation as the product of a binary mask and a continuous amplitude. This separation makes it possible to discuss the choice of coordinates independently of their values. The stochastic formulation in the paper assigns a probability to each binary choice.', zh: '论文式 2 将扰动写成二值掩码与连续幅度的乘积。这样可以先讨论哪些坐标被选中，再讨论选中位置上的数值。在随机二元优化的表述里，每个位置的选择都有相应的概率。'}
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
