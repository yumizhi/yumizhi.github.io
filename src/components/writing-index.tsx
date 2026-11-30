import { ArrowUpRight } from 'lucide-react';
import type { WritingEntry } from '@/lib/posts';
import { Localized } from './language';
import './writing-garden.css';

export function WritingIndex({ posts }: { posts: WritingEntry[] }) {
  return posts.map(post => <article className="writing-essay" key={post.slug}>
    <h2 lang={post.language}>{post.title}</h2>
    <p lang={post.language}>{post.description}</p>
    <a href={post.href} target="_blank" rel="noreferrer">
      <Localized en="Read on Notion" zh="在 Notion 阅读" /><ArrowUpRight size={15} aria-hidden="true" />
    </a>
  </article>);
}
