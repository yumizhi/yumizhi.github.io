import Link from 'next/link';
import { Localized } from '@/components/language';
import { NotFoundSearch } from '@/components/not-found-search';
import { Button } from '@/components/ui/button';

export default function NotFound() {
  return (
    <div className="shell page-heading min-h-[60vh]">
      <div className="eyebrow">404</div>
      <h1><Localized en="Page not found" zh="未找到页面" /></h1>
      <p><Localized en="This address has no page." zh="这个地址没有对应的页面。" /></p>
      <div className="my-6 flex flex-wrap gap-3">
        <Button asChild>
          <Link href="/"><Localized en="Return to the homepage" zh="返回首页" /></Link>
        </Button>
        <NotFoundSearch />
      </div>
    </div>
  );
}
