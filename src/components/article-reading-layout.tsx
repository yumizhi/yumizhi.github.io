import type { ComponentPropsWithoutRef, ReactNode } from 'react';
import './article-reading-layout.css';

type Props = ComponentPropsWithoutRef<'article'> & { navigation: ReactNode };

export function ArticleReadingLayout({ navigation, children, className = '', ...props }: Props) {
  return <article {...props} className={'article-reading-layout ' + className}>
    <aside className="work-reader-sticky"><div className="reading-layout-tools">{navigation}</div></aside>
    <div className="reading-layout-content">{children}</div>
  </article>;
}
