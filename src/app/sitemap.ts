import { techPosts } from '@/lib/tech-posts';
import type {MetadataRoute} from 'next';
import {site,papers,projects} from '@/lib/content';
import {basePath} from '@/lib/paths';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{return ['','research/','projects/','writing/','resources/','cv/',...techPosts.map(p=>`writing/${p.slug}/`),...papers.map(p=>`research/${p.slug}/`),...projects.map(p=>`projects/${p.slug}/`)].map(path=>({url:`${site.url}${basePath}/${path}`}));}
