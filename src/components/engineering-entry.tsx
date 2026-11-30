import type { BilingualText } from '@/lib/tech-posts';
import { Localized } from './language';
import { TransitionLink } from './providers';
import { ExternalArrowIcon } from './icons/animated-icons';
import './writing-garden.css';

export function ReadingTime({ minutes }: { minutes: number }) {
  return <Localized en={minutes + ' min read'} zh={minutes + ' 分钟阅读'} />;
}

type EntryProps = {
  href: string; title: BilingualText; description: BilingualText; date?: string;
  minutes?: number; tags?: string[]; external?: boolean;
};
export function EngineeringEntry({ href, title, description, date, minutes, tags, external }: EntryProps) {
  return <article className="engineering-entry">
    <div className="engineering-meta">{external ? <>Notion · <ExternalArrowIcon size={12} /></> : <>
      <time dateTime={date}>{date}</time>{minutes && <> · <ReadingTime minutes={minutes} /></>}</>}</div>
    <h2><TransitionLink href={href} target={external ? '_blank' : undefined} rel={external ? 'noreferrer' : undefined}><Localized {...title} /></TransitionLink></h2>
    <p><Localized {...description} /></p>
    {tags && <div className="engineering-tags">{tags.map(tag => <span key={tag}>{tag}</span>)}</div>}
  </article>;
}
