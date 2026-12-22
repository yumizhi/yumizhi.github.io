import { ArticleReadingLayout } from '@/components/article-reading-layout';
import {absoluteURL} from '@/lib/paths';
import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArrowUpRight } from 'lucide-react';
import { projects } from '@/lib/content';
import { WorkNavigation, WorkFooter } from '@/components/work-navigation';
import { ProjectCaseContents } from '@/components/project-case-contents';
import { Button } from '@/components/ui/button';
import { Localized } from '@/components/language';
import { ProjectCaseStudy } from '@/components/project-case-study';
import { projectHeaders } from '@/lib/project-chapters';
import '../../portfolio-editorial.css';
export function generateStaticParams(){return projects.map(p=>({slug:p.slug}));}
export const dynamicParams=false;
export async function generateMetadata({params}: {params: Promise<{slug: string}>}): Promise<Metadata> {
 const {slug} = await params;
 const project = projects.find(item => item.slug === slug);
 const url = absoluteURL(`/projects/${slug}/`);
 const metadata: Metadata = {title: project?.title, description: project?.summary, alternates: {canonical: url}};
 if (project?.slug === 'personal-agent') {
   const preview = project.previews?.[0];
   if (preview) {
     const images = [{url: absoluteURL(preview.image), width: preview.width, height: preview.height, alt: preview.alt}];
     metadata.openGraph = {type: 'article', siteName: 'Yihan Meng', title: project.title, description: project.summary, url, images};
     metadata.twitter = {card: 'summary_large_image', title: project.title, description: project.summary, images};
   }
 }
 return metadata;
}
export default async function Project({params}:{params:Promise<{slug:string}>}) {
 const {slug}=await params;
 const p=projects.find(p=>p.slug===slug);
 if(!p)notFound();
 const header = projectHeaders[p.slug];
 const specs = [
  { en: 'Year', zh: '年份' }, { en: 'Focus / Role', zh: '方向 / 角色' },
  { en: 'Core Stack', zh: '核心技术' }, { en: 'Delivery / Access', zh: '交付 / 访问' },
 ];
 return <ArticleReadingLayout className="editorial-shell portfolio-editorial project-detail" data-case={p.slug} data-work={p.slug}
      navigation={<WorkNavigation kind="projects" slug={p.slug}><ProjectCaseContents slug={p.slug} /></WorkNavigation>}>
  <header className="detail-heading portfolio-heading">
   <h1 lang="en">{p.title}</h1>
   <p className="hero-description"><Localized {...header.overview} /></p>
   {(p.demo || p.repo || p.release) && <div className="detail-actions">
    {p.demo&&<Button asChild><a href={p.demo} target="_blank" rel="noreferrer"><Localized en="Open app" zh="打开应用"/> <ArrowUpRight size={16}/></a></Button>}
    {p.repo&&<Button asChild variant="outline"><a href={p.repo} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16}/></a></Button>}
    {p.release&&<Button asChild variant="ghost"><a href={p.release} target="_blank" rel="noreferrer"><Localized en="Releases" zh="版本发布"/> <ArrowUpRight size={16}/></a></Button>}
   </div>}
   {!p.repo && p.technology && <p className="project-source-note"><Localized en={p.technology} zh={p.technologyZh??p.technology} /></p>}
  </header>
  <span className="sr-only" id="project-specs-label"><Localized en="Project specifications" zh="项目信息" /></span>
  <dl className="project-spec-strip" aria-labelledby="project-specs-label">
   {specs.map((label, index) => <div key={label.en}>
    <dt><Localized {...label} /></dt><dd>{index === 0 ? p.year : <Localized {...header.specs[index-1]} />}</dd>
   </div>)}
  </dl>
  <ProjectCaseStudy project={p} />
  {p.repo && <p className="project-availability"><Localized en={p.technology} zh={p.technologyZh??p.technology}/> <a href={p.repo} target="_blank" rel="noreferrer"><Localized en="Documentation" zh="使用文档"/> <ArrowUpRight size={13}/></a></p>}
  <WorkFooter kind="projects" slug={p.slug} />
 </ArticleReadingLayout>;
}
