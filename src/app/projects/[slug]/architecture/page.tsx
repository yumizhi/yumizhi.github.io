import type { Metadata } from 'next';
import { notFound } from 'next/navigation';
import { ArchitectureDocument } from '@/components/architecture/document';
import { landscapes, type Project } from '@/components/architecture/landscapes';
import { projects } from '@/lib/content';
import { absoluteURL } from '@/lib/paths';

export const dynamicParams = false;
export function generateStaticParams() { return Object.keys(landscapes).map(slug => ({ slug })); }
type Props = { params: Promise<{ slug: string }> };
export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project || !(slug in landscapes)) notFound();
  return { title: project.title + ' architecture', description: landscapes[slug as Project].description.en,
    alternates: { canonical: absoluteURL('/projects/' + slug + '/architecture/') } };
}
export default async function Page({ params }: Props) {
  const { slug } = await params;
  const project = projects.find(item => item.slug === slug);
  if (!project || !(slug in landscapes)) notFound();
  return <ArchitectureDocument project={slug as Project} name={project.title} />;
}
