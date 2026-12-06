import { ViewTransition, type ComponentPropsWithoutRef, type ReactNode } from 'react';
import './article-reading-layout.css';
import { ReaderToolbar } from './reader-toolbar';

type Props = ComponentPropsWithoutRef<'article'> & { navigation: ReactNode };

export function ArticleReadingLayout({ navigation, children, className = '', ...props }: Props) {
  const column = <div className="reading-layout-content">{children}</div>;
  return <article {...props} className={'article-reading-layout ' + className}>
    {'data-work' in props ? <ReaderToolbar>{navigation}</ReaderToolbar> :
      <aside className="work-reader-sticky"><div className="reading-layout-tools">{navigation}</div></aside>}
    {'data-work' in props ? <ViewTransition name="route-reading" default="none" enter="route-surface" exit="route-surface" share="route-surface">{column}</ViewTransition> : column}
  </article>;
}
