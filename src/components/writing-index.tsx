'use client';

import { useState } from 'react';
import { projects } from '@/lib/content';
import type { WritingEntry } from '@/lib/posts';
import { EngineeringEntry } from './engineering-entry';
import { FilterTabs } from './filter-tabs';
import { Localized } from './language';

const categories = { All: '全部', 'Systems & Engineering': '系统与工程', 'Research notes': '研究笔记' };

export function WritingIndex({ posts }: { posts: WritingEntry[] }) {
  const [category, setCategory] = useState('All');
  return <>
    <FilterTabs value={category} onChange={setCategory} label="Writing categories" className="writing-filters"
      options={Object.entries(categories).map(([value, zh]) => ({value, label: <Localized en={value} zh={zh} />}))} />
    <div className="engineering-list">{posts.filter(p => category === 'All' || p.category === category).map(p => {
      const project = projects.find(item => item.slug === p.projectSlug);
      return <EngineeringEntry key={p.slug} href={p.href} title={{en:p.title, zh:p.titleZh ?? p.title}}
        description={{en:p.description, zh:p.descriptionZh ?? p.description}} date={p.date} minutes={p.readingMinutes}
        external={p.external} tags={project ? [project.title] : undefined} />;
    })}</div>
  </>;
}
