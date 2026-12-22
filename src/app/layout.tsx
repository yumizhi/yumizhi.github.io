import type { Metadata,Viewport } from 'next';
import '@fontsource-variable/inter/standard.css';
import '@fontsource-variable/noto-sans-sc';
import '@fontsource-variable/newsreader/standard.css';
import '@fontsource-variable/newsreader/standard-italic.css';
import '@fontsource-variable/jetbrains-mono';
import './globals.css';
import './site-motion.css';
import { motionStyle } from '@/lib/motion';
import { browserThemeColors, initialThemeColorScript } from '@/lib/browser-theme-color';
import './editorial-system.css';
import './site-navigation.css';
import './site-shell.css';
import './portfolio-detail-grid.css';
import '@/components/ui/cupertino/glass.css';
import '@/components/ui/cupertino/surfaces.css';
import './home-composition.css';
import { Localized } from '@/components/language';
import { Providers } from '@/components/providers';
import { Header,Footer } from '@/components/header';
import { site } from '@/lib/content';
import {asset,absoluteURL} from '@/lib/paths';
import { coreSearch } from '@/lib/search';
import Script from 'next/script';
export const metadata:Metadata={
 metadataBase:new URL(site.url),alternates:{canonical:absoluteURL('/')},title:{default:'Yihan Meng — Nanjing University',template:'%s — Yihan Meng'},description:site.description,
 authors:[{name:site.name,url:site.url}],creator:site.name,
 openGraph:{type:'website',locale:'en_US',siteName:'Yihan Meng',title:'Yihan Meng — Nanjing University',description:site.description,url:absoluteURL('/'),images:[{url:asset('/images/og.png'),width:1200,height:630,alt:'Yihan Meng — research at Nanjing University'}]},
 twitter:{card:'summary_large_image'},robots:{index:true,follow:true},icons:{icon:asset('/images/nju-seal.svg')},
};
export const viewport:Viewport={
 width:'device-width',initialScale:1,
 themeColor:[
  {media:'(prefers-color-scheme: light)',color:browserThemeColors.light},
  {media:'(prefers-color-scheme: dark)',color:browserThemeColors.dark},
 ],
};
const initialLanguageScript = `try {
  if (localStorage.getItem('homepage-language') === 'zh') {
    document.documentElement.lang = 'zh-Hans';
    document.documentElement.dataset.siteLanguage = 'zh';
  }
} catch {}`;

export default function RootLayout({children}:{children:React.ReactNode}){

 return <html style={motionStyle} lang="en" data-site-language="en" data-theme-preference="system" suppressHydrationWarning><head>
  <script dangerouslySetInnerHTML={{__html: initialLanguageScript}} />
  <script dangerouslySetInnerHTML={{__html: initialThemeColorScript}} />
 </head><body className="site-shell"><Providers><a className="skip-link" href="#main-content"><Localized en="Skip to content" zh="跳至正文" /></a><Header index={coreSearch}/><main id="main-content" tabIndex={-1}>{children}</main><Footer/></Providers><Script id="analytics" strategy="afterInteractive">{`if(location.hostname==='yumizhi.github.io'){window.dataLayer=window.dataLayer||[];function gtag(){dataLayer.push(arguments)}gtag('js',new Date());gtag('config','${site.analytics}');var s=document.createElement('script');s.async=true;s.src='https://www.googletagmanager.com/gtag/js?id=${site.analytics}';document.head.appendChild(s);}`}</Script><script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({'@context':'https://schema.org','@type':'Person',name:site.name,alternateName:site.chineseName,url:site.url,jobTitle:'Ph.D. Candidate',affiliation:{'@type':'CollegeOrUniversity',name:'Nanjing University'},sameAs:[site.github,site.scholar]})}}/></body></html>;
}
