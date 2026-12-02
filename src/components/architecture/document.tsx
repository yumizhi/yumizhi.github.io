'use client';

import Link from 'next/link';
import { ArticleReadingLayout } from '../article-reading-layout';
import { useMemo } from 'react';
import { ArticleSectionNav } from '../article-section-nav';
import { ArrowLeft } from 'lucide-react';
import { useLanguage } from '../language';
import { landscapes, type Project } from './landscapes';
import { subjects } from './subjects';
import { ArchitectureLandscape, SubjectView } from './views';

export function ArchitectureDocument({ project, name }: { project: Project; name: string }) {
  const { language } = useLanguage();
  const zh = language === 'zh';
  const landscape = landscapes[project];
  const sections = subjects[project];
  const toc = useMemo(() => sections.map(({ id, title }) => ({ id, ...title })), [sections]);
  return <ArticleReadingLayout className="atlas-document" data-work={project + '-architecture'}
    navigation={<ArticleSectionNav sections={toc} label={{ en: 'Architecture sections', zh: '架构目录' }} />}>
    <Link className="atlas-back" href={'/projects/' + project + '/#' + project + '-architecture'}><ArrowLeft size={15}/>{name}</Link>
    <header><h1>{name}{zh ? ' 架构' : ' architecture'}</h1>
      <p>{landscape.description[language]}</p>
    </header>
    <figure className="atlas-overview"><ArchitectureLandscape project={project} language={language} linked />
      <figcaption>{landscape.title[language]}</figcaption></figure>
    <div className="atlas-reading">
      <div>{sections.map(s => <section key={s.id} id={s.id}><h2>{s.title[language]}</h2>
        <p>{s.body[language]}</p><SubjectView subject={s} language={language} />
        {s.detail && <p>{s.detail[language]}</p>}
      </section>)}</div>
    </div>
  </ArticleReadingLayout>;
}
