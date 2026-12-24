'use client';

import { useEffect, type ReactNode } from 'react';
import { ThemeProvider, useTheme } from 'next-themes';
import { MotionConfig } from 'motion/react';
import { Toaster } from 'sonner';
import { ScrollChromeProvider } from './scroll-chrome';
import { WorkSheetHost } from './work-navigation';
import { PublicationNavigation } from './publication-navigation';
import { LanguageProvider } from './language';
import { TooltipProvider } from '@/components/ui/tooltip';
import { motionTokens } from '@/lib/motion';
import { syncBrowserThemeColor } from '@/lib/browser-theme-color';

function BrowserThemeColor() {
  const { theme } = useTheme();
  useEffect(() => {
    if (theme) syncBrowserThemeColor(theme);
  }, [theme]);
  return null;
}

function EditorialToaster() {
  const { resolvedTheme } = useTheme();
  return (
    <Toaster
      position="bottom-center"
      duration={2200}
      visibleToasts={1}
      theme={resolvedTheme === 'dark' ? 'dark' : 'light'}
      toastOptions={{
        classNames: {
          toast: 'editorial-toast',
          title: 'editorial-toast-title',
          actionButton: 'editorial-toast-action',
        },
      }}
    />
  );
}

export function Providers({ children }: { children: ReactNode }) {
  return (
    <LanguageProvider>
      <ThemeProvider attribute="class" defaultTheme="system" enableSystem>
        <BrowserThemeColor />
        <MotionConfig reducedMotion="user" transition={{ duration: motionTokens.layout, ease: motionTokens.ease }}>
          <TooltipProvider delayDuration={240}>
            <ScrollChromeProvider>
              <PublicationNavigation><WorkSheetHost>{children}</WorkSheetHost></PublicationNavigation>
            </ScrollChromeProvider>
            <EditorialToaster />
          </TooltipProvider>
        </MotionConfig>
      </ThemeProvider>
    </LanguageProvider>
  );
}

export { default as TransitionLink } from 'next/link';
