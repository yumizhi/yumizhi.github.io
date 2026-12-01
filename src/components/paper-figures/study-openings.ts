type Passage = { en: string; zh: string };
type StudyOpening = { title: Passage; method: Passage; verification: Passage; paragraphs: Passage[] };

export const studyOpenings: Record<'tide' | 'sasbo' | 'sparse-meta-learning', StudyOpening> = {
  tide: {
    method: { en: 'Writing and propagating the watermark', zh: '水印的写入与传播' },
    verification: { en: 'Verification by partial inversion', zh: '通过部分反演核验水印' },
    title: { en: 'Preserving a generation trajectory', zh: '沿生成轨迹保留水印' },
    paragraphs: [
      { en: 'A diffusion sampler starts from noise. At each step the text condition guides a small change to the latent. An early change can alter the composition of the finished image even when the prompt and random seed are held fixed. For provenance, the generator needs to leave a mark that a verifier can later recognize while preserving the image this particular run would have produced.', zh: '扩散采样从噪声开始。每一步，模型根据文本条件调整潜变量。即使提示词和种子固定，早期状态的一点改动也可能改变最终画面的构图。要为生成图像标记来源，需要同时保住两样东西：核验者能识别的信号，以及这一次采样原本会生成的画面。' },
      { en: 'Writing into the initial noise gives the mark the full sampling trajectory to propagate, including the steps that establish layout. A later write preserves those early steps, but leaves fewer updates for the signal to become part of the image. Subsequent text guidance can also compete with the change introduced by the mark.', zh: '在初始噪声中写入，信号可以沿整段轨迹传播，也会参与决定布局的早期更新。推迟写入能保留这段轨迹，代价是留给信号传播的步数变少，后续文本引导还可能与水印引导争用同一方向。' },
      { en: 'TIDE writes a learned template into a selected frequency band at an intermediate step. A second learned condition helps propagate the signal. The sampler uses the recent history of text guidance to decide which part of this auxiliary update to keep and how much weight to give it.', zh: 'TIDE 在一个中间步，将选定频带内的系数替换为学到的模板，再用共同训练的辅助条件引导后续传播。近期文本引导的轨迹提供了一个局部参照，用来判断水印更新能保留哪个方向，以及这一步该给它多少权重。' }
    ],
  },
  sasbo: {
    method: { en: 'Binary support and continuous amplitudes', zh: '二值支撑集与连续幅度' },
    verification: { en: 'Reading a channel support map', zh: '通道支撑图的读法' },
    title: { en: 'Separating location from amplitude', zh: '把改动位置与改动幅度分开' },
    paragraphs: [
      {en: 'A change to a color image has both an extent and an intensity. Many channels can change by one gray level, or a handful of channels can change substantially. SASBO studies how the prediction of an image classifier depends on changes confined to a small set of coordinates. The paper counts nonzero entries in the perturbation and separately limits how far their values may move.', zh: '描述一幅彩色图像的变化，需要区分范围与强度。大量通道可以各变一个灰度级，少数几个通道也可以各变很多。SASBO 研究的是图像改动集中在很少坐标上时，分类器的预测如何变化。论文分别约束扰动中的非零项数目和每项允许的数值变化。'},
      {en: 'At one location in an RGB image there are three channel values. Under the coordinate convention used here, changing red and blue occupies two entries even though both changes appear at the same point on a displayed image. A support map records the locations of nonzero entries. The signed amplitudes at those entries are a second object. Together they specify the difference between the original image and the example in the paper.', zh: '一幅 RGB 图像的同一空间位置有三个通道值。按本文所用的坐标计数，同一位置的红色与蓝色通道若都发生变化，就占用两个坐标，但显示出来仍位于同一个点。非零项所在的位置构成支撑集，各项带符号的变化量是另一组数值。两者合在一起，才能描述论文示例与原图之间的差异。'}
    ],
  },
  'sparse-meta-learning': {
    method: { en: 'Model roles and the spatial budget', zh: '模型分工与空间预算' },
    verification: { en: 'Interpreting cross-model transfer', zh: '跨模型迁移的评估范围' },
    title: { en: 'Sparse perturbations across classifiers', zh: '固定像素预算下的跨模型迁移' },
    paragraphs: [
      {en: 'Two classifiers can agree on the label of an image while relying on different parts of its input. The paper studies how a change confined to a fixed number of spatial locations carries over from one classifier to another. Its budget counts pixel positions. Red, green and blue at a selected position belong to the same group. This differs from a channel-by-channel count and matters when comparing descriptions of sparsity.', zh: '两个分类器可能给同一幅图像相同的标签，判断所依赖的输入信息却有所不同。本文研究限定改动位置数量时，同一份图像变化能否在另一模型上产生相应影响。预算以像素位置为单位，同一位置的红、绿、蓝三个通道属于一组。与逐通道计数相比，这一区别会直接影响如何理解论文所说的稀疏程度。'},
      {en: 'The study separates the models used to construct a candidate image from those used to evaluate transfer. Within the available model pool, each task assigns some classifiers to the support group and another to the query role. The query evaluates a proposal produced using the support group. The independent target appears only in the transfer evaluation. Agreement inside the pool and transfer beyond it consequently answer different research questions.', zh: '论文区分用于形成候选图像的模型和用于评估迁移的模型。在可用模型池内，每个任务划分出支持组和查询模型。查询模型评价由支持组给出的候选，独立目标模型只在迁移评估中使用。因此，池内模型能否给出一致反馈，与这种变化能否迁移到池外，是评估中的两个不同层次。'}
    ],
  },
};
