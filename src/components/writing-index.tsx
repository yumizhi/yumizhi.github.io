import { ArrowUpRight } from 'lucide-react';
import type { WritingEntry } from '@/lib/posts';
import { Localized } from './language';
import './writing-garden.css';

export function WritingIndex({ posts }: { posts: WritingEntry[] }) {
  return posts.map(post => (
    <article className="writing-essay" key={post.slug}>
      <div className="writing-essay-meta">
        <Localized
          en={post.language === 'zh' ? 'Chinese · Notion · Opens in a new tab' : 'English · Notion · Opens in a new tab'}
          zh={post.language === 'zh' ? '中文 · Notion · 新标签页' : '英文 · Notion · 新标签页'}
        />
      </div>
      <h2>
        <a href={post.href} target="_blank" rel="noreferrer">
          <span lang={post.language}>{post.title}</span>
          <ArrowUpRight size={16} aria-hidden="true" />
        </a>
      </h2>
      {post.descriptionEn ? (
        <p><Localized en={post.descriptionEn} zh={post.description} /></p>
      ) : (
        <p lang={post.language}>{post.description}</p>
      )}
    </article>
  ));
}
