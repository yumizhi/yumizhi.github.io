'use client';

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import Link from 'next/link';

export function Redirect({ href }: { href: string }) {
  const router = useRouter();

  useEffect(() => { router.replace(href); }, [href, router]);

  return (
    <div className="shell page-heading">
      <h1><span lang="en">CV</span> <span lang="zh-Hans">简历</span></h1>
      <p><Link href={href} className="underline underline-offset-4">
        <span lang="en">Continue to the CV</span> · <span lang="zh-Hans">前往简历</span>
      </Link></p>
    </div>
  );
}
