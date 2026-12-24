import { getWritingEntries } from './posts';
import { papers, projects, resources, type Paper } from './content';
export type SearchItem={title:string;kind:string;href:string;keywords:string;external?:boolean};

export function paperSearchKeywords(paper: Paper) {
  const topicZh = paper.topic === 'Watermarking' ? '图像水印' : '对抗学习';
  return [paper.keywords, paper.shortTitle, ...paper.authors, paper.venue, paper.year, paper.topic, topicZh, paper.summary, paper.summaryZh].join(' ');
}

export function matchesSearch(title: string, keywords: string, query: string) {
  const text = (title + ' ' + keywords).toLocaleLowerCase();
  return query.trim().toLocaleLowerCase().split(/\s+/).every(term => text.includes(term));
}

export const coreSearch:SearchItem[]=[
  ...getWritingEntries().map(p => ({title:p.title, kind:'Writing', href:p.href, external:p.external,
    keywords:[p.description, p.category, 'diffusion Notion 中文'].join(' ')})),
  ...papers.map(p=>({title:p.title,kind:'Research',href:`/research/${p.slug}/`,keywords:paperSearchKeywords(p)})),
  ...projects.map(p=>({title:p.title,kind:'Projects',href:`/projects/${p.slug}/`,keywords:[p.description,p.summaryZh,p.category,p.categoryZh].filter(Boolean).join(' ')})),
  {title:'Curriculum Vitae',kind:'CV',href:'/cv/',keywords:'education experience resume CV 简历 教育 经历 蒙一涵'},
  {title:'Papers, slides, and documents',kind:'Resources',href:'/resources/',keywords:'PDF poster CV download 资源 海报 论文 下载 文档'},
  ...resources.map(r => ({title:r.title,kind:'Resources',href:'/resources/?file='+r.id,keywords:`${r.type} ${r.year} ${r.description} ${r.descriptionZh ?? ""} ${r.titleZh ?? ""} PDF 资源 下载 ${r.type === "Paper" ? "论文" : r.type === "Poster" ? "海报" : ""}` })),
];
