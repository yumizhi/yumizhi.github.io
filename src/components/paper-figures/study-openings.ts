export const studyOpenings = {
  tide: {
    title: { en: 'Same prompt and seed, a different car angle', zh: '同一提示词和种子，镜头却换了方向' },
    paragraphs: [
      {
        en: 'The unmarked car faces the camera; Tree-Ring shows its tail lights. Changing the starting noise can change the composition even when the prompt and seed match. ROBIN delays the write. TIDE also protects the composition during the denoising that follows.',
        zh: '无水印图里跑车正对镜头，Tree-Ring 却露出了车尾。提示词和种子相同，改动初始噪声仍会改变构图。ROBIN 推迟水印写入，TIDE 则进一步在写入后的去噪过程中保护构图。',
      },
    ],
  },
  sasbo: {
    title: { en: 'Sparsity is a count, not a magnitude', zh: '稀疏度数的是位置，不是幅度' },
    paragraphs: [
      {
        en: 'An untouched entry adds one to ℓ₀ the moment it changes, however slightly. Changing an active entry further adds nothing. SASBO counts image-tensor entries, so two changed color channels at one pixel count twice.',
        zh: '一个坐标只要从未改动变为有改动，无论幅度多小，ℓ₀ 都加一；已改动的坐标变化再大，也不会多计一次。SASBO 按图像张量元素计数，同一像素改了两个颜色通道，就计作两项。',
      },
    ],
  },
  'sparse-meta-learning': {
    title: { en: 'Does a sparse change carry over?', zh: '稀疏扰动能迁移到其他模型吗？' },
    paragraphs: [
      {
        en: 'A change that fools one classifier may leave another unaffected. With a fixed pixel budget, every position tuned to one model uses a slot that could transfer better. SAM tests a proposal on a second surrogate during optimization. The evaluation models never supply feedback.',
        zh: '能让一个分类器认错的改动，换个模型可能就不起作用了。像素预算固定，留给单个模型的每个位置都可能挤掉更能迁移的位置。SAM 在优化过程中另留一个替代模型检验候选更新，最终的测试模型从不提供反馈。',
      },
    ],
  },
};
