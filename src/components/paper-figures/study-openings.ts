type Passage = { en: string; zh: string };
type StudyOpening = { title: Passage; paragraphs: Passage[] };

export const studyOpenings: Record<'tide' | 'sasbo' | 'sparse-meta-learning', StudyOpening> = {
  tide: {
    title: { en: 'Which way is the car facing?', zh: '同一辆车，为什么换了个朝向？' },
    paragraphs: [
      {en: 'Look at the car in Figure 2. With the same prompt and seed, the unmarked run shows the front of the car. In the Tree-Ring example we see its tail lights. Both images satisfy the prompt. A prompt-alignment score alone would miss a change that is obvious to a viewer comparing the pair.', zh: '看图 2 里的跑车。同一条提示词、同一个种子，无水印样本画出了车头，Tree-Ring 样本却露出了尾灯。两幅图都符合提示词。只考察图文匹配得分，就容易漏掉这处一眼可见的构图变化。'},
      {en: 'The seed determines a starting latent. Editing it changes the input to every subsequent denoising step. TIDE lets the early steps run with the original latent, writes a learned template into a ring of Fourier coefficients partway through sampling, and then continues from that edited state.', zh: '种子决定采样的初始潜变量。修改起点会改变后面每一步的输入。TIDE 先从原始潜变量出发，让画面形成初步轮廓，再在一次中间更新中，把一圈傅里叶系数换成学到的模板，从这里继续去噪。'},
      {en: 'Delaying the write leaves a second question. How much guidance should keep the mark readable as the image develops? TIDE measures the overlap between the watermark update and recent text updates. It removes the overlapping component and limits the size of the remaining update. The verifier later inverts the received image to the write step and measures the mismatch inside the same ring.', zh: '推迟写入后还有一个问题：画面继续细化时，要用多大力度保住水印？TIDE 估计水印更新与近期文本更新的重叠，扣除重叠分量，再限制剩余更新的强度。核验者将收到的图像部分反演至写入位置，在同一频带内计算与模板的距离。'}
    ],
  },
  sasbo: {
    title: { en: 'What counts as one change?', zh: '改动一次，究竟是在数什么？' },
    paragraphs: [
      {en: 'Two images can have similar total distortion and very different footprints. A small change at every coordinate touches the whole image. A larger change at a handful of coordinates leaves the rest exactly as it was. The ℓ₀ count records which coordinates changed, irrespective of the size of each nonzero change.', zh: '总失真相近的两幅图，改动范围可能完全不同。给每个通道加一点微扰，会碰到整幅图。只改几个通道，其余位置则能逐值保留。ℓ₀ 统计发生变化的坐标个数，每个非零改动都只计一次。'},
      {en: 'SASBO gives each coordinate two variables. A binary mask decides whether the coordinate can change. A bounded amplitude gives the signed amount when the mask is on. Holding one variable fixed makes the other question easier to ask. The paired masks below show how the method estimates whether opening a gate helps.', zh: 'SASBO 为每个坐标设置两个变量。二值掩码决定能否改动，受限的连续幅度决定打开开关后往哪个方向改、改多少。轮流固定其中一项，就可以分别研究位置和幅度。下文的成对掩码展示如何估计打开某个开关的作用。'}
    ],
  },
  'sparse-meta-learning': {
    title: { en: 'Will another classifier notice the same pixels?', zh: '另一个分类器也会在意这些像素吗？' },
    paragraphs: [
      {en: 'Suppose we have a budget of fifty spatial positions. Each position buys all three color channels at that pixel. A choice that strongly changes one classifier’s output may have little effect on another. A single source-model score gives us no way to see that difference.', zh: '假设预算是五十个空间位置，每个位置包含该像素的三个颜色通道。一组像素可能强烈影响一个分类器，却几乎不改变另一个分类器的输出。只看源模型上的得分，看不到这种差异。'},
      {en: 'SAM rehearses transfer during optimization. In one episode the support models propose an update. A different surrogate, held out of that inner update, evaluates the proposal. The next sparse candidate depends on this second evaluation. Across episodes the roles change, while the spatial budget and per-channel bound stay fixed.', zh: 'SAM 在优化过程中预演迁移。每轮先由支持模型提出更新，再交给未参与这一步的查询模型评估。第二次评估参与决定下一轮稀疏候选。各轮交换模型角色，空间位置预算和每个通道的幅度限制保持一致。'}
    ],
  },
};
