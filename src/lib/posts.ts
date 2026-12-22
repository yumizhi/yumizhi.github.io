export type WritingEntry = {
  slug: string;
  title: string;
  description: string;
  descriptionEn?: string;
  category: string;
  href: string;
  external: boolean;
  language: 'en' | 'zh';
};

export function getWritingEntries(): WritingEntry[] {
  return [{
    slug: 'understand-diffusion-model',
    title: 'Diffusion Model 的直观理解、数学原理和代码实现',
    description: '从图像概率分布出发，梳理扩散模型的加噪与去噪过程，并结合数学推导和代码说明生成过程。',
    descriptionEn: 'An introduction to diffusion models, from image distributions and the noising and denoising processes to their mathematical derivation and implementation.',
    category: 'Research notes',
    href: 'https://lappland-saluzzo.notion.site/understand-diffusion-model',
    external: true,
    language: 'zh',
  }];
}
