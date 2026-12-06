'use client';

import { Search } from 'lucide-react';
import { Button } from './ui/button';
import { Localized } from './language';

export function NotFoundSearch() {
  return (
    <Button
      variant="outline"
      onClick={() => document.getElementById('site-search-trigger')?.click()}
    >
      <Search size={16} aria-hidden="true" />
      <Localized en="Search site" zh="站内搜索" />
    </Button>
  );
}
