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
      {en: 'This paper studies transferability under a fixed spatial budget. A change to a small set of pixels can affect two image classifiers differently, even when both assign the same label to the original image. The evaluation therefore distinguishes the models available during development from the models used to measure transfer.', zh: '这篇论文研究固定像素预算下的跨模型迁移。两个分类器可以对原图给出相同的标签，但当同一组像素发生变化时，两者的输出可能不同。因此，论文区分开发时可以使用的模型与评估迁移效果的模型。'},
      {en: 'Within a meta-learning task, the available models take different roles. The support models and the query model come from the surrogate pool. The target classifier used in the transfer evaluation is outside that task. This distinction matters when interpreting the cross-model feedback in the method figure.', zh: '在一次元学习任务里，可用模型分别承担支持模型和查询模型的角色，两者都来自替代模型池。最终用于迁移评估的目标分类器不参与这次任务。方法图中所说的跨模型反馈发生在池内，后文的迁移评估则涉及池外的目标模型。'}
    ],
  },
};
