import type {MetadataRoute} from 'next';
import {site,papers,projects} from '@/lib/content';
import {basePath} from '@/lib/paths';
export const dynamic='force-static';
export default function sitemap():MetadataRoute.Sitemap{return ['','research/','projects/','writing/','resources/','cv/',...papers.map(p=>`research/${p.slug}/`),...projects.flatMap(p=>[`projects/${p.slug}/`,`projects/${p.slug}/architecture/`])].map(path=>({url:`${site.url}${basePath}/${path}`}));}
