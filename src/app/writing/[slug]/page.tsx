import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { absoluteURL } from '@/lib/paths';
import { getTechPostBySlug, techPosts } from '@/lib/tech-posts';
import { TechPostReader } from '@/components/tech-post-reader';
import '../../portfolio-editorial.css';

export const dynamicParams = false;
export function generateStaticParams() {
  return techPosts.map(({ slug }) => ({ slug }));
}

type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const post = getTechPostBySlug((await params).slug);
  if (!post) notFound();
  const url = absoluteURL(`/writing/${post.slug}/`);
  return { title: post.title.en, description: post.summary.en, keywords: post.tags, alternates: { canonical: url },
    openGraph: { type: 'article', title: post.title.en, description: post.summary.en, url, tags: post.tags },
    twitter: { card: 'summary', title: post.title.en, description: post.summary.en } };
}

export default async function WritingPost({ params }: Props) {
  const post = getTechPostBySlug((await params).slug);
  if (!post) notFound();
  const next = techPosts[(techPosts.indexOf(post) + 1) % techPosts.length];
  return <TechPostReader post={post} next={{ slug:next.slug, title:next.title }} />;
}
